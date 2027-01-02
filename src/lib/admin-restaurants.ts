import type { Restaurant, RestaurantWithStats } from "./restaurants";

/** The editable restaurant columns; calculated review statistics are deliberately excluded. */
export type RestaurantFormState = Omit<Restaurant, "id" | "created_at" | "photo_path"> & { photo_path: string };

export const emptyRestaurantForm: RestaurantFormState = {
  name: "",
  cuisine: "",
  address: "",
  city: "Perth",
  description: "",
  price_level: 2,
  phone: "",
  hours: "",
  accessibility_notes: "",
  latitude: null,
  longitude: null,
  food_categories: "",
  drinks: "",
  desserts: "",
  photo_path: "",
};

/** Copies only real restaurant columns, never the reviews or ratings calculated for display. */
export function restaurantForm(r: RestaurantWithStats): RestaurantFormState {
  return {
    name: r.name,
    cuisine: r.cuisine,
    address: r.address,
    city: r.city,
    description: r.description,
    price_level: r.price_level,
    phone: r.phone,
    hours: r.hours,
    accessibility_notes: r.accessibility_notes,
    latitude: r.latitude,
    longitude: r.longitude,
    food_categories: r.food_categories,
    drinks: r.drinks,
    desserts: r.desserts,
    photo_path: r.photo_path ?? "",
  };
}

export function restaurantPayload(form: RestaurantFormState) {
  return { ...form, photo_path: form.photo_path.trim() || null };
}
