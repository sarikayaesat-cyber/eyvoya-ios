CREATE TABLE public.feedback_submissions (
 id uuid PRIMARY KEY,
 category text NOT NULL,
 message text NOT NULL,
 language text NOT NULL DEFAULT 'en',
 status text NOT NULL DEFAULT 'new',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 submitter_hash text NOT NULL
);
GRANT SELECT, UPDATE ON public.feedback_submissions TO authenticated;
GRANT ALL ON public.feedback_submissions TO service_role;
ALTER TABLE public.feedback_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads feedback" ON public.feedback_submissions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates feedback" ON public.feedback_submissions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX feedback_submissions_date ON public.feedback_submissions(created_at DESC);
CREATE INDEX feedback_submissions_sender ON public.feedback_submissions(submitter_hash, created_at);
CREATE FUNCTION public.validate_feedback() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 IF NEW.category NOT IN ('request','suggestion','complaint','feedback') OR length(trim(NEW.message)) NOT BETWEEN 1 AND 2000 OR NEW.language NOT IN ('en','tr','ar','fr','de','es','it','zh','hi','el') OR NEW.status NOT IN ('new','in_progress','resolved','closed') THEN RAISE EXCEPTION 'Invalid feedback'; END IF;
 IF TG_OP = 'UPDATE' THEN NEW.id := OLD.id; NEW.created_at := OLD.created_at; NEW.submitter_hash := OLD.submitter_hash; NEW.category := OLD.category; NEW.message := OLD.message; NEW.language := OLD.language; END IF;
 NEW.updated_at := now(); RETURN NEW; END $$;
CREATE TRIGGER validate_feedback BEFORE INSERT OR UPDATE ON public.feedback_submissions FOR EACH ROW EXECUTE FUNCTION public.validate_feedback();
CREATE FUNCTION public.submit_feedback(p_id uuid,p_category text,p_message text,p_language text,p_hash text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_hash,0));
 IF EXISTS (SELECT 1 FROM public.feedback_submissions WHERE id=p_id AND submitter_hash=p_hash) THEN RETURN p_id; END IF;
 IF (SELECT count(*) FROM public.feedback_submissions WHERE submitter_hash=p_hash AND created_at > now()-interval '1 minute') >= 5 THEN RAISE EXCEPTION 'Too many submissions'; END IF;
 INSERT INTO public.feedback_submissions(id,category,message,language,submitter_hash) VALUES(p_id,p_category,trim(p_message),p_language,p_hash); RETURN p_id;
END $$;
REVOKE ALL ON FUNCTION public.submit_feedback(uuid,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_feedback(uuid,text,text,text,text) TO service_role;