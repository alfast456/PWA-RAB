import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function WeddingsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  if (process.env.NEXTAUTH_SECRET) {
    try {
      session = await getServerSession(authOptions);
    } catch {
      session = null;
    }
  }

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <>{children}</>;
}
