CREATE TABLE public.user_places (
  user_id uuid NOT NULL,
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('want_to_go', 'recent')),
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, restaurant_id, kind)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_places TO authenticated;
GRANT ALL ON public.user_places TO service_role;
ALTER TABLE public.user_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own places read" ON public.user_places FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own places add" ON public.user_places FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own places update" ON public.user_places FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own places remove" ON public.user_places FOR DELETE TO authenticated USING (auth.uid() = user_id);