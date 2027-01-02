import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { usePickerOpen } from "@/lib/i18n";

/** Give a slow page this long to show its heading. */
const WAIT_MS = 10_000;

/** Moves the reading position to a heading, waiting for it if the page is still loading. */
function focusHeading(selector: string): () => void {
  const before = document.activeElement;
  const move = () => {
    const heading = document.querySelector<HTMLElement>(selector);
    if (!heading) return false;
    if (!heading.hasAttribute("tabindex")) {
      heading.tabIndex = -1;
      heading.style.outline = "none";
    }
    heading.focus({ preventScroll: true });
    return true;
  };
  if (move()) return () => undefined;
  const observer = new MutationObserver(() => {
    // The visitor has already moved on: leave them where they are.
    const moved = document.activeElement !== before && document.activeElement !== document.body;
    if (moved || move()) stop();
  });
  const timer = setTimeout(() => observer.disconnect(), WAIT_MS);
  const stop = () => {
    clearTimeout(timer);
    observer.disconnect();
  };
  observer.observe(document.body, { childList: true, subtree: true });
  return stop;
}

/**
 * Pages change without a browser page load, so without this VoiceOver and TalkBack stay on a control that no
 * longer exists, or read the page behind the language screen. The first page opened keeps its normal start.
 */
export function ScreenReaderFocus() {
  const pickerOpen = usePickerOpen();
  const pathname = useRouterState({ select: (s) => s.resolvedLocation?.pathname });
  const opened = useRef(false);
  useEffect(() => {
    if (!pathname) return;
    const first = !opened.current;
    opened.current = true;
    if (!pickerOpen) return first ? undefined : focusHeading("#main h1");
    const dialog = document.getElementById("lang-title")?.closest<HTMLElement>('[role="dialog"]');
    const behind = [...(dialog?.parentElement?.children ?? [])].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== dialog && !el.inert);
    behind.forEach((el) => { el.inert = true; });
    const stop = focusHeading("#lang-title");
    return () => {
      stop();
      behind.forEach((el) => { el.inert = false; });
    };
  }, [pathname, pickerOpen]);
  return null;
}
