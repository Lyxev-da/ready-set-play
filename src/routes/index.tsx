import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const GameShell = lazy(() => import("@/arcade/GameShell"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ready, Set, Fry — Pixel Chicken Arcade" },
      { name: "description", content: "Roll a basket, stack number patterns, collect crispy tiers, and play Classic Cut or Extra Crispy in Ready, Set, Fry." },
      { property: "og:title", content: "Ready, Set, Fry — Pixel Chicken Arcade" },
      { property: "og:description", content: "Chase rare number patterns in a greasy pixel arcade, with Classic Cut and Extra Crispy runs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Loading() {
  return <main className="arcade-loading" aria-busy="true"><h1>READY, SET, FRY</h1><p>HEATING THE OIL…</p></main>;
}

function Index() {
  return <ClientOnly fallback={<Loading />}><Suspense fallback={<Loading />}><GameShell /></Suspense></ClientOnly>;
}
