import { describe, expect, it } from "vitest";
import { restaurantForm, restaurantPayload } from "@/lib/admin-restaurants";
import type { RestaurantWithStats } from "@/lib/restaurants";

const listed: RestaurantWithStats = {
  id: "11111111-0000-0000-0000-000000000001",
  created_at: "2026-01-01T00:00:00Z",
  name: "Harbour Lantern",
  cuisine: "Seafood",
  address: "12 Mends Street, South Perth",
  city: "Perth",
  description: "A real listing",
  price_level: 2,
  phone: "08 9367 1100",
  hours: "Daily 11am to 9pm",
  accessibility_notes: "Step-free entrance",
  latitude: -31.974,
  longitude: 115.851,
  food_categories: "Seafood",
  drinks: "Wine",
  desserts: "Sorbet",
  photo_path: "11111111-0000-0000-0000-000000000001/photo.jpg",
  avgRating: 4.5,
  reviewCount: 2,
  reviews: [],
};

describe("admin restaurant editing", () => {
  it("copies editable details without calculated review fields", () => {
    const form = restaurantForm(listed);
    expect(form.name).toBe("Harbour Lantern");
    expect(form.photo_path).toBe(listed.photo_path);
    expect(form).not.toHaveProperty("reviews");
    expect(form).not.toHaveProperty("avgRating");
    expect(form).not.toHaveProperty("reviewCount");
    expect(restaurantPayload(form)).not.toHaveProperty("reviews");
  });

  it("stores an empty photo as null rather than an empty object path", () => {
    expect(restaurantPayload({ ...restaurantForm(listed), photo_path: "  " }).photo_path).toBeNull();
  });
});
