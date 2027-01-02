import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Wave } from "@/components/Wave";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import logo from "../assets/eyvoya-surfboard-logo.png.asset.json";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { langInfo, openLanguagePicker, useLang, useT } from "@/lib/i18n";
import { ABOUT_LABELS } from "@/lib/about-content";
import { CONTACT_VOICE } from "@/lib/contact-voice";
import { useFreeVoiceOnly, useSoundEnabled } from "@/lib/sounds";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Top menu item; the current page turns teal and underlined, so colour is never the only signal. White on teal needs bold text of this size. */
const BOX =
  "inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full border-2 px-4 text-[1.05rem] font-bold text-foreground underline-offset-4 hover:bg-accent data-[state=open]:bg-accent data-[status=active]:border-primary data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:underline";
const NAV_BOX = `${BOX} border-transparent`;
/** Add Your Restaurant: navy on the orange accent. */
const MINT_BOX = `${BOX} border-sun bg-sun data-[status=active]:border-foreground`;
/** Sign in / Sign out: teal outline. */
const CORAL_BOX = `${BOX} border-primary`;
/** Phone menu rows are white boxes with a teal outline. */
const ROW = "w-full rounded-md border-primary text-lg";
const MENU_ITEM = "min-h-12 px-3 text-lg";
const FREE_VOICE_HINT = "When on, EYVOYA uses only your device's own voice and speech recognition, with no paid services.";
const ABOUT_PATHS = ["/about", "/guide", "/contact"];

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  const lang = useLang();
  const tr = useT();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const aboutOpenedOn = useRef("");
  const [sound, setSound] = useSoundEnabled();
  const [freeVoice, setFreeVoice] = useFreeVoiceOnly();

  // Choosing a page closes the phone menu.
  useEffect(() => setMenuOpen(false), [pathname]);

  const signOut = async () => {
    setMenuOpen(false);
    await queryClient.cancelQueries();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  };
  const chooseLanguage = () => {
    setMenuOpen(false);
    openLanguagePicker();
  };

  const aboutActive = ABOUT_PATHS.some((p) => pathname.startsWith(p)) ? "active" : undefined;
  const about = ABOUT_LABELS[lang].title;
  const contact = CONTACT_VOICE[lang].nav;
  const languageLabel = (
    <>
      {tr("language")}: <span lang={langInfo(lang).tag}>{langInfo(lang).native}</span>
    </>
  );
  const adminLink = (className: string) =>
    isAdmin ? <Link to="/admin" className={className}>Admin</Link> : <Link to="/admin-login" className={className}>Admin</Link>;
  const account = (className: string) =>
    user ? (
      <button type="button" onClick={signOut} className={className}>Sign out</button>
    ) : (
      <Link to="/auth" className={className}>Sign in</Link>
    );

  return (
    <header className="edge-to-edge relative z-10 bg-card text-foreground">
      <nav
        aria-label="Main"
        className="mx-auto max-w-4xl px-4 py-3 md:max-w-5xl md:px-8 lg:max-w-6xl"
        onKeyDown={(e) => {
          if (e.key === "Escape" && menuOpen) {
            setMenuOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="flex items-center gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-bold">
            <span className="flex flex-col items-center leading-tight">
              {/* The logo sits straight on the white bar. */}
              <img src={logo.url} alt="EYVOYA" width={1000} height={336} fetchPriority="high" className="h-12 w-auto shrink-0" />
              <span className="pt-1 text-xs font-light tracking-widest">By Esat Sarıkaya</span>
            </span>
          </Link>

          {/* Wide screens: one compact row with two dropdowns. */}
          <ul className="hidden flex-1 items-center gap-1 xl:flex">
            <li><Link to="/" activeOptions={{ exact: true }} className={NAV_BOX}>Home</Link></li>
            <li>
              <DropdownMenu onOpenChange={(open) => { if (open) aboutOpenedOn.current = window.location.pathname; }}>
                <DropdownMenuTrigger data-status={aboutActive} className={NAV_BOX}>
                  About EYVOYA <ChevronDown aria-hidden="true" className="size-4" />
                </DropdownMenuTrigger>
                {/* After choosing another page, screen reader focus belongs on that page's heading, not back on this menu. */}
                <DropdownMenuContent align="start" className="min-w-56" onCloseAutoFocus={(e) => { if (window.location.pathname !== aboutOpenedOn.current) e.preventDefault(); }}>
                  <DropdownMenuItem asChild className={MENU_ITEM}><Link to="/about">{about}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild className={MENU_ITEM}><Link to="/guide">How It Works</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild className={MENU_ITEM}><Link to="/contact">{contact}</Link></DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
            <li><Link to="/restaurants" className={NAV_BOX}>Restaurants</Link></li>
            <li><Link to="/add-restaurant" className={MINT_BOX}>Add Your Restaurant</Link></li>
            <li>
              <DropdownMenu>
                <DropdownMenuTrigger className={NAV_BOX}>
                  Accessibility <ChevronDown aria-hidden="true" className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-80">
                  <DropdownMenuItem className={cn(MENU_ITEM, "border-s-4 border-primary")} onSelect={chooseLanguage}>
                    <Globe aria-hidden="true" />
                    <span>{languageLabel}</span>
                  </DropdownMenuItem>
                  <DropdownMenuCheckboxItem
                    className="min-h-12 border-s-4 border-sun text-lg"
                    checked={sound}
                    onCheckedChange={(v) => setSound(v === true)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    Sound feedback: {sound ? "On" : "Off"}
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    className="min-h-12 border-s-4 border-foreground text-lg"
                    checked={freeVoice}
                    onCheckedChange={(v) => setFreeVoice(v === true)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    <span>
                      Free voice only: {freeVoice ? "On" : "Off"}
                      <span className="block text-sm text-muted-foreground">{FREE_VOICE_HINT}</span>
                    </span>
                  </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
            <li>{adminLink(NAV_BOX)}</li>
            <li className="ms-auto">{account(CORAL_BOX)}</li>
          </ul>

          {/* Phones and tablets: one Menu button. */}
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((o) => !o)}
            className={cn(CORAL_BOX, "ms-auto gap-2 xl:hidden", menuOpen && "bg-accent")}
          >
            {menuOpen ? <X aria-hidden="true" className="size-6" /> : <Menu aria-hidden="true" className="size-6" />}
            {menuOpen ? "Close menu" : "Menu"}
          </button>
        </div>

        <ul id="site-menu" hidden={!menuOpen} className="mt-3 space-y-2 border-t-2 border-border pt-3 xl:hidden">
          <li><Link to="/" activeOptions={{ exact: true }} className={cn(NAV_BOX, ROW)}>Home</Link></li>
          <MenuSection title="About EYVOYA">
            <li><Link to="/about" className={cn(NAV_BOX, ROW)}>{about}</Link></li>
            <li><Link to="/guide" className={cn(NAV_BOX, ROW)}>How It Works</Link></li>
            <li><Link to="/contact" className={cn(NAV_BOX, ROW)}>{contact}</Link></li>
          </MenuSection>
          <MenuSection title="Restaurants">
            <li><Link to="/restaurants" className={cn(NAV_BOX, ROW)}>Restaurants</Link></li>
            <li><Link to="/add-restaurant" className={cn(MINT_BOX, "w-full rounded-md text-lg")}>Add Your Restaurant</Link></li>
          </MenuSection>
          {/* Voice settings start open so they are never more than one step away. */}
          <MenuSection title="Accessibility" defaultOpen>
            <li>
              <button
                type="button"
                onClick={chooseLanguage}
                className="inline-flex min-h-12 w-full items-center gap-2 rounded-md border-2 border-primary bg-card px-3 text-lg font-bold"
              >
                <Globe aria-hidden="true" className="size-5" />
                <span>{languageLabel}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                role="switch"
                aria-checked={sound}
                onClick={() => setSound(!sound)}
                className="inline-flex min-h-12 w-full items-center rounded-md border-2 border-sun bg-card px-3 text-lg font-bold aria-checked:bg-sun"
              >
                Sound feedback: {sound ? "On" : "Off"}
              </button>
            </li>
            <li>
              <button
                type="button"
                role="switch"
                aria-checked={freeVoice}
                aria-describedby="free-voice-hint"
                onClick={() => setFreeVoice(!freeVoice)}
                className="inline-flex min-h-12 w-full items-center rounded-md border-2 border-foreground bg-card px-3 text-lg font-bold aria-checked:bg-foreground aria-checked:text-card"
              >
                Free voice only: {freeVoice ? "On" : "Off"}
              </button>
              <p id="free-voice-hint" className="pt-1 text-sm">{FREE_VOICE_HINT}</p>
            </li>
          </MenuSection>
          <li>{adminLink(cn(NAV_BOX, ROW))}</li>
          <li>{account(cn(CORAL_BOX, "w-full rounded-md text-lg"))}</li>
        </ul>
      </nav>
      <Wave className="absolute inset-x-0 top-full h-6 text-card" />
    </header>
  );
}

/** One collapsible group in the phone menu. */
function MenuSection({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-12 w-full items-center justify-between rounded-md border-2 border-primary px-4 text-lg font-bold"
      >
        {title}
        <ChevronDown aria-hidden="true" className={cn("size-5 transition-transform", open && "rotate-180")} />
      </button>
      <ul id={id} hidden={!open} className="mt-2 space-y-2 ps-4">
        {children}
      </ul>
    </li>
  );
}
