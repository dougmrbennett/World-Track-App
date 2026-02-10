import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AppLayout from "@/components/layout/AppLayout";
import Providers from "@/components/layout/Providers";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Providers>
      <AppLayout>{children}</AppLayout>
    </Providers>
  );
}
