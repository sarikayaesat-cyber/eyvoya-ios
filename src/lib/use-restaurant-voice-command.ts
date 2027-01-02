import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { restaurantsQuery } from "./restaurants";
import { resolveRestaurantVoiceCommand } from "./restaurant-voice-command";

/** Existing secondary microphones reuse Home's restaurant intent rules. */
export function useRestaurantVoiceCommand() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async (text: string, explicitOnly = false) => {
    const rows = await queryClient.ensureQueryData(restaurantsQuery);
    const command = resolveRestaurantVoiceCommand(text, rows, explicitOnly);
    if (!command) return false;
    if (command.kind === "detail") {
      await navigate({ to: "/restaurants/$id", params: { id: command.restaurant.id }, search: { nav: command.nav, heard: text, voice: true } });
    } else {
      await navigate({ to: "/restaurants", search: { q: command.query, heard: text } });
    }
    return true;
  };
}