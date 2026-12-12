import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") {
    redirect("/sign-in");
  }
  return <>{children}</>;
}
