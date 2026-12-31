"use client";

import { useState, useEffect } from "react";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";
import { FiMenu } from "react-icons/fi";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const pathname = usePathname();
  const router = useRouter();

  // Authentication and role checking
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/signin");
      return;
    }

    const role = session.user.role;

    const required = pathname.includes("/admin")
      ? "admin"
      : pathname.includes("/manager")
      ? "manager"
      : pathname.includes("/customer")
      ? "customer"
      : null;

    if (required && role !== required) {
      router.replace("/unauthorized");
    }
  }, [isPending, session, pathname, router]);

  return (
    <div className="drawer lg:drawer-open min-h-screen bg-[#FAFCFA]">

      <input
        id="dashboard-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={isSidebarOpen}
        onChange={(e) => setIsSidebarOpen(e.target.checked)}
      />

      <div className="drawer-content flex min-w-0 flex-col">

        {/* Mobile Navbar */}
        <div className="navbar border-b border-gray-200 bg-white px-4 lg:hidden">

          <label
            htmlFor="dashboard-drawer"
            className="btn btn-ghost btn-square"
            aria-label="Open dashboard sidebar"
          >
            <FiMenu size={22} />
          </label>

          <span className="ml-2 text-lg font-bold text-[#174B35]">
            CaterPro Dashboard
          </span>

        </div>

        {/* Dashboard Content - Always Render */}
        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>

      </div>

      {/* Sidebar */}
      <div className="drawer-side z-40">

        <label
          htmlFor="dashboard-drawer"
          aria-label="Close dashboard sidebar"
          className="drawer-overlay"
        />

        <div className="min-h-full w-64 bg-[#174B35]">

          <DashboardSidebar
            onNavigate={() => setIsSidebarOpen(false)}
          />

        </div>

      </div>

      {/* Authentication Loading Overlay */}
      {(isPending || !session?.user) && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-white">
          <div className="text-center">

            <span className="loading loading-spinner loading-lg text-[#174B35]"></span>

            <p className="mt-3 text-sm text-gray-600">
              Loading dashboard...
            </p>

          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardLayout;