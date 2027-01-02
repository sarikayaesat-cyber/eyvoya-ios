import { z } from "zod";

export const submissionSchema = z.object({
  name: z.string().trim().min(1, "Please enter the restaurant name.").max(120, "Name must be under 120 characters."),
  address: z.string().trim().min(1, "Please enter the address.").max(200, "Address must be under 200 characters."),
  contact_email: z.string().trim().email("Please enter a valid email address.").max(255),
  cuisine: z.string().trim().min(1, "Please enter the cuisine type.").max(80, "Cuisine must be under 80 characters."),
  food_categories: z.string().trim().min(1, "Please list at least one food category.").max(300, "Keep this under 300 characters."),
  drinks: z.string().trim().max(300, "Keep this under 300 characters."),
  desserts: z.string().trim().max(300, "Keep this under 300 characters."),
});

export type Submission = z.infer<typeof submissionSchema>;

/** Suburb, city, state and country are stored inside the address so search and approval need no new database fields. */
export function withLocation(form: Submission, city: string, state: string, suburb = "", country = ""): Submission {
  const lower = form.address.toLowerCase();
  const missing = (v: string) => v.trim() && !lower.includes(v.trim().toLowerCase()) ? v.trim() : "";
  const cityState = [missing(city), state && !new RegExp(`\\b${state}\\b`, "i").test(form.address) ? state : ""].filter(Boolean).join(" ");
  const parts = [missing(suburb), cityState, country && country !== "Australia" ? missing(country) : ""].filter(Boolean);
  return { ...form, address: parts.length ? `${form.address.trim()}, ${parts.join(", ")}` : form.address };
}
