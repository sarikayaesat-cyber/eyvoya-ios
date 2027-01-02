ALTER TABLE public.reviews ADD COLUMN status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.reviews ADD COLUMN flags text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.reviews ADD COLUMN status_code text;
UPDATE public.reviews SET status = 'approved';
UPDATE public.reviews SET status_code = 'EW-' || upper(substr(md5(id::text), 1, 6)) WHERE status_code IS NULL;
ALTER TABLE public.reviews ADD CONSTRAINT reviews_status_chk CHECK (status IN ('pending','approved','rejected'));
CREATE UNIQUE INDEX reviews_status_code_idx ON public.reviews(status_code);

CREATE OR REPLACE FUNCTION public.review_flags(_body text, _name text)
RETURNS text[] LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE t text := lower(coalesce(_body,'') || ' ' || coalesce(_name,'')); f text[] := '{}';
BEGIN
  IF t ~ '\m(fuck\w*|shit\w*|bitch\w*|cunt\w*|bastard|dickhead|asshole|arsehole|wanker|bullshit)\M' THEN f := f || 'profanity'; END IF;
  IF t ~ '\m(idiot|moron|stupid|retard\w*|scum|disgusting people|loser)\M' THEN f := f || 'offensive'; END IF;
  IF t ~ '\m(nigger\w*|faggot\w*|kike|chink|spic|tranny|go back to your country|subhuman)\M' THEN f := f || 'hate_speech'; END IF;
  IF t ~ '\m(kill|murder|burn down|shoot|stab|bomb|hurt you|beat you|i will find you)\M' THEN f := f || 'threat'; END IF;
  IF t ~ '(https?://|www\.|\.com\M|\m(buy now|free money|click here|promo code|crypto|casino|discount code)\M)' OR t ~ '(.)\1{7,}' THEN f := f || 'spam'; END IF;
  IF t ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' OR t ~ '(\+?61|0)[\s-]?[2-9]([\s-]?\d){8}' OR t ~ '\d{3}[\s-]?\d{3}[\s-]?\d{3,4}' THEN f := f || 'personal_info'; END IF;
  RETURN f;
END $$;

CREATE OR REPLACE FUNCTION public.reviews_before_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN NEW.status := 'pending'; END IF;
  NEW.flags := public.review_flags(NEW.body, NEW.author_name);
  IF NEW.status_code IS NULL THEN
    NEW.status_code := 'EW-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reviews_before_insert BEFORE INSERT ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.reviews_before_insert();

DROP POLICY "Anyone reads reviews" ON public.reviews;
CREATE POLICY "Public reads approved reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (status = 'approved');
CREATE POLICY "Owners read own reviews" ON public.reviews FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins read all reviews" ON public.reviews FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.review_status(_code text)
RETURNS TABLE(status text, restaurant_name text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.status, x.name, r.created_at FROM public.reviews r JOIN public.restaurants x ON x.id = r.restaurant_id
  WHERE r.status_code = upper(trim(_code)) LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.review_status(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE(id uuid, email text, created_at timestamptz, is_admin boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  RETURN QUERY SELECT u.id, u.email::text, u.created_at, public.has_role(u.id, 'admin') FROM auth.users u ORDER BY u.created_at DESC;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;