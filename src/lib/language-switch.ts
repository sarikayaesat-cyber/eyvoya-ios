import { detectLanguageRequest, langInfo, setLang, t } from "./i18n";
import { hasVoiceFor } from "./native-voice";

/**
 * If the spoken text asks for another language, switches the whole app and speaks a short
 * confirmation in the new language. Returns true when handled. Uses only the device voice.
 */
export function handleLanguageRequest(text: string, speak: (t: string) => unknown, setStatus?: (s: string) => void): boolean {
  const lang = detectLanguageRequest(text);
  if (!lang) return false;
  setLang(lang);
  const msg = t("switched");
  const missing = hasVoiceFor(lang) === false;
  setStatus?.(missing ? `${msg} (No ${langInfo(lang).name} voice is installed on this device, so speech may use another accent. Text is shown on screen.)` : msg);
  void speak(msg);
  return true;
}
