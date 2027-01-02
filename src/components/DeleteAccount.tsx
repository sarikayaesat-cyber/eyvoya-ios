import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { useAuth } from "@/lib/auth";
import { langInfo, useLang } from "@/lib/i18n";
import { clearDevicePlaces } from "@/lib/my-places";
import { storeCopy } from "@/lib/store-copy";
import { cn } from "@/lib/utils";

/** Lets a signed-in visitor delete their own account straight away, without writing an email. */
export function DeleteAccount() {
  const { user, isAdmin, loading } = useAuth();
  const lang = useLang();
  const c = storeCopy(lang);
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteMyAccount);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const confirm = async () => {
    setBusy(true);
    setStatus(c.deleting);
    const result = await remove().catch(() => ({ ok: false as const, reason: "failed" as const }));
    if (!result.ok) {
      setStatus(result.reason === "admin" ? c.deleteAdmin : c.deleteFailed);
      setBusy(false);
      return;
    }
    clearDevicePlaces();
    await queryClient.cancelQueries();
    await supabase.auth.signOut({ scope: "local" });
    setStatus(c.deleted);
    setBusy(false);
  };

  return (
    <section aria-labelledby="delete-account" lang={langInfo(lang).tag} dir={langInfo(lang).dir} className="space-y-3 rounded-xl border-2 border-destructive bg-card p-5">
      <h2 id="delete-account" className="text-2xl font-bold">{c.deleteTitle}</h2>
      <p className="text-lg leading-relaxed">{c.deleteBody}</p>
      <p role="status" aria-live="polite" className="text-lg font-semibold">{status}</p>
      {!loading && !user && !status && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-lg">{c.deleteSignIn}</p>
          <Button asChild size="lg" variant="outline"><Link to="/auth">{c.signIn}</Link></Button>
        </div>
      )}
      {user && isAdmin && <p className="text-lg font-semibold">{c.deleteAdmin}</p>}
      {user && !isAdmin && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="lg" variant="destructive" className="h-auto min-h-14 whitespace-normal text-lg" disabled={busy}><Trash2 aria-hidden="true" /> {c.deleteButton}</Button>
          </AlertDialogTrigger>
          <AlertDialogContent dir={langInfo(lang).dir} className="max-h-[90dvh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-2xl">{c.deleteConfirm}</AlertDialogTitle>
              <AlertDialogDescription className="text-lg text-foreground">{user.email}. {c.deleteBody}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel className="min-h-12 text-lg">{c.cancel}</AlertDialogCancel>
              <AlertDialogAction className={cn(buttonVariants({ variant: "destructive" }), "min-h-12 text-lg")} onClick={() => void confirm()}>{c.deleteYes}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </section>
  );
}
