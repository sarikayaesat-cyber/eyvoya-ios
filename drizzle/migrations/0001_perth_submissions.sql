ALTER TABLE public.restaurants
  ADD COLUMN food_categories text NOT NULL DEFAULT '',
  ADD COLUMN drinks text NOT NULL DEFAULT '',
  ADD COLUMN desserts text NOT NULL DEFAULT '';

CREATE TABLE public.restaurant_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  address text NOT NULL CHECK (char_length(address) BETWEEN 1 AND 200),
  contact_email text NOT NULL CHECK (char_length(contact_email) BETWEEN 3 AND 255),
  cuisine text NOT NULL CHECK (char_length(cuisine) BETWEEN 1 AND 80),
  food_categories text NOT NULL DEFAULT '' CHECK (char_length(food_categories) <= 300),
  drinks text NOT NULL DEFAULT '' CHECK (char_length(drinks) <= 300),
  desserts text NOT NULL DEFAULT '' CHECK (char_length(desserts) <= 300),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.restaurant_submissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.restaurant_submissions TO authenticated;
GRANT ALL ON public.restaurant_submissions TO service_role;

ALTER TABLE public.restaurant_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone submits pending" ON public.restaurant_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE POLICY "Admins read submissions" ON public.restaurant_submissions
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update submissions" ON public.restaurant_submissions
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete submissions" ON public.restaurant_submissions
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));