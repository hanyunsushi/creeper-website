import { redirect } from "next/navigation";

import { getInitialTopbarUser } from "../lib/auth/topbar-session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const initialUser = await getInitialTopbarUser();
  if (!initialUser) redirect("/login?next=%2F%3Fedit%3Dcontent");
  if (initialUser.role !== "admin") redirect("/");
  redirect("/?edit=content");
}
