import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save, Upload, CreditCard, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import StatusBadge from "@/components/StatusBadge";
import { DOCUMENTS_BUCKET, downloadDocument } from "@/lib/documents";
import {
  JOURNEY_STAGES,
  PAYMENT_STATUSES,
  prettyStatus,
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Client = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country_from: string | null;
  travelers: string | null;
  purpose: string | null;
  lifestyle: string | null;
  timeline: string | null;
  package_id: string | null;
  package_title: string | null;
  package_price: number | null;
  payment_status: string;
  stage: string;
  created_at: string;
};

type Payment = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string | null;
  merchant_reference: string;
  created_at: string;
};

type Session = {
  id: string;
  start_time: string | null;
  status: string | null;
  event_type: string | null;
  package_title: string | null;
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  completed: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  reversed: "bg-slate-200 text-slate-700",
  amount_mismatch: "bg-orange-100 text-orange-800",
};

type Doc = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_url: string;
  created_at: string;
};

const AdminClientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [client, setClient] = useState<Client | null>(null);
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docDescription, setDocDescription] = useState("");
  const [docCategory, setDocCategory] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const cRes = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
      if (cRes.error) throw cRes.error;
      const clientData = cRes.data as Client | null;
      setClient(clientData);
      if (clientData) {
        const [docs, pays, books] = await Promise.all([
          supabase
            .from("documents")
            .select("*")
            .ilike("client_email", clientData.email)
            .order("created_at", { ascending: false }),
          supabase
            .from("transactions")
            .select("id, amount, currency, status, payment_method, merchant_reference, created_at")
            .ilike("email", clientData.email)
            .order("created_at", { ascending: false }),
          supabase
            .from("bookings")
            .select("id, start_time, status, event_type, package_title")
            .ilike("attendee_email", clientData.email)
            .order("start_time", { ascending: false }),
        ]);
        if (docs.error) throw docs.error;
        setDocuments((docs.data as Doc[]) ?? []);
        setPayments(pays.error ? [] : ((pays.data as Payment[]) ?? []));
        setSessions(books.error ? [] : ((books.data as Session[]) ?? []));
      } else {
        setDocuments([]);
        setPayments([]);
        setSessions([]);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load client");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const updateField = (field: keyof Client, value: string) => {
    if (!client) return;
    setClient({ ...client, [field]: value });
  };

  const saveClient = async () => {
    if (!client) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("clients")
        .update({
          full_name: client.full_name,
          email: client.email,
          phone: client.phone,
          country_from: client.country_from,
          payment_status: client.payment_status,
          stage: client.stage,
        })
        .eq("id", client.id);
      if (error) throw error;
      toast.success("Client updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async () => {
    if (!client || !docFile || !docTitle.trim()) {
      toast.error("Title and file are required");
      return;
    }
    setUploading(true);
    try {
      const ext = docFile.name.split(".").pop();
      const path = `${client.email.trim().toLowerCase()}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .upload(path, docFile, { upsert: false });
      if (uploadError) throw uploadError;

      // Store the storage path, not a public URL: files are private and opened via signed links.
      const { error: insertError } = await supabase.from("documents").insert({
        client_email: client.email,
        title: docTitle.trim(),
        description: docDescription.trim() || null,
        category: docCategory.trim() || null,
        file_url: path,
      });
      if (insertError) throw insertError;

      // The client email (and its entry in Notifications) is sent server-side by /api/notify
      // via a Supabase webhook on documents INSERT, so nothing to log here.
      toast.success("Document uploaded — the client will be emailed");
      setDocTitle("");
      setDocDescription("");
      setDocCategory("");
      setDocFile(null);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-accent" size={28} />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-4">Client not found</p>
        <Button variant="outline" asChild>
          <Link to="/admin/clients"><ArrowLeft size={16} /> Back to clients</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/admin/clients"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent mb-4"
      >
        <ArrowLeft size={16} /> Back to clients
      </Link>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">{client.full_name}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <StatusBadge status={client.payment_status} kind="payment" />
            <StatusBadge status={client.stage} kind="stage" />
            <span className="text-xs text-muted-foreground">Added {formatDate(client.created_at)}</span>
          </div>
        </div>
        <Button variant="gold" onClick={saveClient} disabled={saving}>
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          Save Changes
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm space-y-4">
          <h2 className="font-heading font-bold text-lg text-foreground">Profile Details</h2>
          <Field label="Full Name" value={client.full_name} onChange={(v) => updateField("full_name", v)} />
          <Field label="Email" value={client.email} onChange={(v) => updateField("email", v)} />
          <Field label="Phone" value={client.phone ?? ""} onChange={(v) => updateField("phone", v)} />
          <Field label="Country" value={client.country_from ?? ""} onChange={(v) => updateField("country_from", v)} />

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Package</Label>
            <p className="mt-1 text-sm font-medium text-foreground">
              {client.package_title ?? "—"}{" "}
              {client.package_price != null && `(${formatCurrency(client.package_price)})`}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Payment Status
              </Label>
              <Select value={client.payment_status} onValueChange={(v) => updateField("payment_status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{prettyStatus(s)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Set automatically when a Pesapal payment completes. Change it only for offline payments.
              </p>
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Journey Stage
              </Label>
              <Select value={client.stage} onValueChange={(v) => updateField("stage", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {JOURNEY_STAGES.map((s) => (
                    <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-4 border-t border-border grid sm:grid-cols-2 gap-3 text-sm">
            <Meta label="Travelers" value={client.travelers} />
            <Meta label="Purpose" value={client.purpose} />
            <Meta label="Lifestyle" value={client.lifestyle} />
            <Meta label="Timeline" value={client.timeline} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-heading font-bold text-lg text-foreground mb-4 flex items-center gap-2">
              <CreditCard size={18} className="text-accent" /> Payments
            </h2>
            {payments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No Pesapal payments from this client yet.</p>
            ) : (
              <ul className="space-y-3">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm border-b border-border pb-3 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">
                        {p.currency} {Number(p.amount).toLocaleString()}
                        <span className="text-muted-foreground font-normal"> · {p.payment_method ?? "Pesapal"}</span>
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {formatDateTime(p.created_at)} · {p.merchant_reference}
                      </p>
                    </div>
                    <span className={`status-badge ${PAYMENT_STATUS_STYLES[p.status] ?? "bg-slate-100 text-slate-700"}`}>
                      {prettyStatus(p.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-heading font-bold text-lg text-foreground mb-4 flex items-center gap-2">
              <CalendarClock size={18} className="text-accent" /> Sessions
            </h2>
            {sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sessions booked yet.</p>
            ) : (
              <ul className="space-y-3">
                {sessions.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 text-sm border-b border-border pb-3 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{b.package_title || b.event_type || "Consultation"}</p>
                      <p className="text-xs text-muted-foreground">{b.start_time ? formatDateTime(b.start_time) : "Date TBD"}</p>
                    </div>
                    <StatusBadge status={b.status} kind="booking" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-heading font-bold text-lg text-foreground mb-1">Upload Document</h2>
            <p className="text-sm text-muted-foreground mb-4">Visible in the client's dashboard.</p>
            <div className="space-y-3">
              <Field label="Title" value={docTitle} onChange={setDocTitle} />
              <Field label="Category" value={docCategory} onChange={setDocCategory} />
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                  Description
                </Label>
                <Textarea value={docDescription} onChange={(e) => setDocDescription(e.target.value)} rows={2} />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">File</Label>
                <Input type="file" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)} />
              </div>
              <Button variant="gold" onClick={uploadDocument} disabled={uploading} className="w-full">
                {uploading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                Upload Document
              </Button>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-heading font-bold text-lg text-foreground mb-4">Client Documents</h2>
            {documents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
            ) : (
              <ul className="space-y-3">
                {documents.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-3 text-sm border-b border-border pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{d.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(d.created_at)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadDocument(d.file_url).catch((err) =>
                          toast.error(err instanceof Error ? err.message : "This document couldn't be opened."),
                        )
                      }
                      className="text-accent text-xs font-semibold hover:underline"
                    >
                      Download
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Field = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) => (
  <div>
    <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">{label}</Label>
    <Input value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const Meta = ({ label, value }: { label: string; value: string | null }) => (
  <div>
    <span className="text-muted-foreground text-xs uppercase tracking-wider">{label}</span>
    <p className="font-medium text-foreground mt-0.5">{value || "—"}</p>
  </div>
);

export default AdminClientDetail;
