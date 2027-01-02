import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/server/require-user";
import { MAX_AUDIO_BYTES, transcribe } from "@/server/ai-audio";

export const Route = createFileRoute("/api/transcribe")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await requireUser(request);
        if (denied) return denied;
        const declared = Number(request.headers.get("content-length") ?? "0");
        if (declared > MAX_AUDIO_BYTES + 64 * 1024) {
          return Response.json({ error: "Recording is too long." }, { status: 413 });
        }
        const form = await request.formData().catch(() => null);
        const file = form?.get("file");
        if (!(file instanceof File) || !file.size || file.size > MAX_AUDIO_BYTES || !file.type.startsWith("audio/")) {
          return Response.json({ error: "Please record a short voice message." }, { status: 400 });
        }
        const upstream = await transcribe(file);
        return new Response(upstream.body, {
          status: upstream.status,
          headers: {
            "Content-Type": upstream.headers.get("Content-Type") ?? "text/event-stream",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
