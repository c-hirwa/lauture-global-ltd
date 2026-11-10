import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import logo from "@/assets/logo-lauture.webp";

const MIN_PASSWORD_LENGTH = 8;

// Landing page for the "reset your password" email link. Supabase signs the visitor in
// from the link (a recovery session); here they choose the new password.
const ResetPassword = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const mismatch = confirm.length > 0 && password !== confirm;
  const valid = password.length >= MIN_PASSWORD_LENGTH && password === confirm;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated. You're signed in.");
    navigate("/dashboard", { replace: true });
  };

  const inputClass = "bg-primary-foreground/5 border-primary-foreground/15 text-primary-foreground";
  const labelClass = "text-primary-foreground/80 text-xs uppercase tracking-wider mb-1.5 block";

  return (
    <main className="min-h-screen flex items-center justify-center bg-[hsl(226_65%_10%)] px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex justify-center mb-8">
          <img src={logo} alt="Lauture Global" className="h-12 w-auto" />
        </Link>

        <div className="rounded-2xl border border-accent/25 bg-[hsl(226_55%_14%)] p-8 shadow-2xl">
          <h1 className="font-heading text-2xl font-bold text-primary-foreground text-center mb-1">
            Choose a new password
          </h1>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-accent" size={28} />
            </div>
          ) : !user ? (
            <div className="text-center space-y-4 mt-4">
              <p className="text-sm text-primary-foreground/80">
                This reset link has expired or was already used. Request a new one and we'll email it to you.
              </p>
              <Button variant="gold" className="w-full" asChild>
                <Link to="/login">Back to sign in</Link>
              </Button>
            </div>
          ) : (
            <>
              <p className="text-primary-foreground/60 text-sm text-center mb-6">
                For <strong className="text-primary-foreground/90">{user.email}</strong>
              </p>
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <Label htmlFor="new-password" className={labelClass}>New password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-xs text-primary-foreground/50 mt-1.5">At least {MIN_PASSWORD_LENGTH} characters.</p>
                </div>
                <div>
                  <Label htmlFor="confirm-password" className={labelClass}>Confirm new password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    aria-invalid={mismatch}
                    className={inputClass}
                  />
                  {mismatch && <p className="text-xs text-red-300 mt-1.5">The passwords don't match.</p>}
                </div>
                <Button type="submit" variant="gold" size="lg" className="w-full" disabled={busy || !valid}>
                  {busy ? <Loader2 className="animate-spin" size={18} /> : "Save new password"}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default ResetPassword;
