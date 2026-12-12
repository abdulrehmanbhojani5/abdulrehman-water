import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let businessName = "Water Supply";
  try {
    await connectDB();
    const business = await Business.findById(session.user.businessId)
      .select("name")
      .lean();
    if (business?.name) businessName = business.name;
  } catch {
    // DB may be unavailable during first setup; layout still renders.
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden md:block">
        <div className="sticky top-0 h-screen">
          <Sidebar businessName={businessName} />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--border)] bg-white/80 px-4 py-3 backdrop-blur md:hidden">
          <p className="font-[family-name:var(--font-display)] font-semibold">
            Abdul Rehman Water Supply
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {session.user.name}
          </p>
        </header>
        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-6">
          {children}
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
