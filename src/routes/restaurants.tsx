import { createFileRoute, Outlet } from "@tanstack/react-router";

// Shared URL parent only: both browsing and detail pages must mount their own content.
export const Route = createFileRoute("/restaurants")({
  staticData: { sitemap: false }, component: Outlet });