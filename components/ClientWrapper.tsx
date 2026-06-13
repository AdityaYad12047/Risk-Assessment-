"use client";
/**
 * Client-side dynamic loader for HomeClient.
 *
 * `ssr: false` must be used inside a Client Component in the
 * Next.js App Router. This thin wrapper satisfies that constraint
 * while keeping app/page.tsx as a clean Server Component entry.
 *
 * Why ssr:false? A browser extension (Bisect / BIS, extension ID
 * egjidjbpglichdcondbcbdnbeeppgdph) injects `bis_skin_checked`
 * attributes into every <div> before React hydrates, causing a
 * hydration mismatch tree diff in the console. Skipping SSR means
 * there is no server-rendered HTML to conflict with — the component
 * renders purely on the client, making the error impossible.
 */
import dynamic from "next/dynamic";

const HomeClient = dynamic(() => import("@/components/HomeClient"), {
  ssr: false,
  loading: () => null,
});

export default function ClientWrapper() {
  return <HomeClient />;
}
