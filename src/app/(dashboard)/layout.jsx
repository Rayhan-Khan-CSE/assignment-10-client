"use client";

import { useState } from "react";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";
import { FiMenu } from "react-icons/fi";

const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
                <div className="navbar bg-white border-b border-gray-200 px-4 lg:hidden">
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

                {/* Dashboard Content */}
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
        </div>
    );
};

export default DashboardLayout;