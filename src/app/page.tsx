import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LandingHero from "@/components/landing/LandingHero";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/feed");

  return <LandingHero />;
}
