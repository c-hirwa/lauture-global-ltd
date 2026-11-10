-- Privacy and abuse hardening (2026-11-10)
--
-- APPLY ONLY AFTER the matching app version is live and the Cal.com webhook is set up
-- (CAL_WEBHOOK_SECRET in Vercel + webhook in Cal.com). After this migration:
--   * client documents are private and opened through short-lived signed links,
--   * bookings are written only by /api/cal-webhook,
--   * intake records are written only by /api/intake.
-- The older app version wrote all three from the browser and would stop working.

-- 1. Client documents: private bucket, readable by admins and by the client they belong to.
UPDATE storage.buckets SET public = false WHERE id = 'client-documents';

DROP POLICY IF EXISTS "Anyone can view client documents" ON storage.objects;

DROP POLICY IF EXISTS "Admins can view client documents" ON storage.objects;
CREATE POLICY "Admins can view client documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'client-documents' AND public.is_admin());

-- documents.file_url holds the storage path for new uploads and a full public URL for
-- older rows; match both.
DROP POLICY IF EXISTS "Clients can view their own document files" ON storage.objects;
CREATE POLICY "Clients can view their own document files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'client-documents'
    AND EXISTS (
      SELECT 1
      FROM public.documents d
      WHERE lower(d.client_email) = lower(auth.jwt() ->> 'email')
        AND (d.file_url = storage.objects.name
             OR d.file_url LIKE '%/client-documents/' || storage.objects.name)
    )
  );

-- 2. Bookings: one row per Cal.com booking, written by the webhook (service role) only.
-- Remove duplicate rows for the same Cal.com booking (keeps the earliest) so the unique
-- index can be created.
DELETE FROM public.bookings a
USING public.bookings b
WHERE a.booking_uid IS NOT NULL
  AND a.booking_uid = b.booking_uid
  AND (a.created_at > b.created_at OR (a.created_at = b.created_at AND a.id > b.id));

CREATE UNIQUE INDEX IF NOT EXISTS bookings_booking_uid_key ON public.bookings (booking_uid);

DROP POLICY IF EXISTS "Anyone can create bookings" ON public.bookings;
REVOKE INSERT ON public.bookings FROM anon, authenticated;

-- 3. Intake: the public can no longer insert client records directly.
DROP POLICY IF EXISTS "Anyone can submit intake form" ON public.clients;
REVOKE INSERT ON public.clients FROM anon, authenticated;
