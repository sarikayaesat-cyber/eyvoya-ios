CREATE TABLE public.review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('offensive', 'spam', 'false', 'personal_info', 'other')),
  reporter_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (review_id, reporter_hash)
);
CREATE INDEX review_reports_reporter_idx ON public.review_reports (reporter_hash, created_at);
GRANT SELECT, DELETE ON public.review_reports TO authenticated;
GRANT ALL ON public.review_reports TO service_role;
ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read review reports" ON public.review_reports FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins dismiss review reports" ON public.review_reports FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));