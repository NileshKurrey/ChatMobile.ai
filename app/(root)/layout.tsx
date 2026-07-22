import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { RootLayoutClient } from "@/components/root-layout-client";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return <RootLayoutClient>{children}</RootLayoutClient>;
}
