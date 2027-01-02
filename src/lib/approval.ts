export const VOICE_REVIEW_CONFIRMATION = "Thank you for your review. Your feedback has been successfully received and is awaiting administrator approval. Thank you for supporting EYVOYA.";
export const RESTAURANT_CONFIRMATION = "Thank you! Your restaurant information has been successfully submitted. Your application is now awaiting administrator approval. We appreciate your interest in EYVOYA.";

export type ReviewKind = "written" | "voice";
export function reviewKind(hasDictation: boolean): ReviewKind {
  return hasDictation ? "voice" : "written";
}
export function approvedReviews<T extends { status: string }>(reviews: T[]): T[] {
  return reviews.filter((review) => review.status === "approved");
}