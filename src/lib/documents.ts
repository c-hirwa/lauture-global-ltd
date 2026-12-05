import { supabase } from "@/lib/supabase";

export const DOCUMENTS_BUCKET = "client-documents";

/**
 * `documents.file_url` holds the storage path (e.g. "<lowercase client email>/1730000000.pdf").
 * Older rows hold a full public URL; this extracts the path from those too.
 */
export const documentPath = (fileUrl: string) => {
  const marker = `/${DOCUMENTS_BUCKET}/`;
  const i = fileUrl.indexOf(marker);
  return i >= 0 ? decodeURIComponent(fileUrl.slice(i + marker.length).split("?")[0]) : fileUrl;
};

/**
 * Downloads a client document through a link that expires after one minute.
 * The bucket is private: only admins and the client the document belongs to can get a link.
 */
export async function downloadDocument(fileUrl: string) {
  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(documentPath(fileUrl), 60, { download: true });
  if (error || !data?.signedUrl) throw new Error("This document couldn't be opened. Please try again.");
  // The link is served as a download, so this doesn't navigate away from the page.
  window.location.assign(data.signedUrl);
}
