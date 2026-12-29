
"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    FiArrowLeft,
    FiGrid,
    FiClipboard,
    FiPackage,
    FiPlusCircle,
    FiUsers,
    FiUser,
    FiFileText,
    FiLogOut,
    FiCoffee,
    FiCalendar,
    FiTag,
    FiCheckCircle,
    FiDollarSign,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
const navigationByRole = {
    customer: {
        label: "Customer Dashboard",
        items: [
            {
                title: "Dashboard Overview",
                href: "/dashboard/customer",
                icon: FiGrid,
            },
            {
                title: "Explore Catering Packages",
                href: "/dashboard/customer/packages",
                icon: FiCoffee,
            },
            {
                title: "My Bookings",
                href: "/dashboard/customer/bookings",
                icon: FiCalendar,
            },
            {
                title: "Booking Details",
                href: "/dashboard/customer/bookings",
                // /[id]",
                icon: FiClipboard,
            },
            {
                title: "Profile Management",
                href: "/dashboard/customer/profile",
                icon: FiUser,
            },
        ],
    },

    manager: {
        label: "Manager Dashboard",
        items: [
            {
                title: "Dashboard Overview",
                href: "/dashboard/manager",
                icon: FiGrid,
            },
            {
                title: "Manage Catering Packages",
                href: "/dashboard/manager/packages",
                icon: FiPackage,
            },
            {
                title: "Manage Booking Requests",
                href: "/dashboard/manager/bookings",
                icon: FiClipboard,
            },
            {
                title: "Booking Requests",
                href: "/dashboard/manager/bookings",
                icon: FiCalendar,
            },
            {
                title: "Manage Confirmed Events",
                href: "/dashboard/manager/events",
                icon: FiCheckCircle,
            },
            {
                title: "Payment & Revenue Overview",
                href: "/dashboard/manager/payments",
                icon: FiDollarSign,
            },
            {
                title: "Profile Management",
                href: "/dashboard/manager/profile",
                icon: FiUser,
            },
        ],
    },

    admin: {
        label: "Admin Dashboard",
        items: [
            {
                title: "Dashboard Overview",
                href: "/dashboard/admin",
                icon: FiGrid,
            },
            {
                title: "Manage Catering Managers",
                href: "/dashboard/admin/managers",
                icon: FiUsers,
            },
            {
                title: "Manage Customers",
                href: "/dashboard/admin/customers",
                icon: FiUser,
            },
            {
                title: "Manage Catering Packages",
                href: "/dashboard/admin/packages",
                icon: FiPackage,
            },
            {
                title: "Manage Catering Categories",
                href: "/dashboard/admin/categories",
                icon: FiTag,
            },
            {
                title: "Manage All Bookings",
                href: "/dashboard/admin/bookings",
                icon: FiCalendar,
            },
            {
                title: "Manage Transactions",
                href: "/dashboard/admin/transactions",
                icon: FiDollarSign,
            },
        ],
    },
};
const isActive = (pathname, href) => {
    return pathname === href;
};
const NavSection = ({ label, items, pathname, onNavigate }) => {
    return (
        <div className="mb-6">
            <p className="mb-3 px-4 text-xs font-bold uppercase tracking-widest text-green-200/60">
                {label}
            </p>
            <ul className="menu gap-1 p-0">
                {items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(pathname, item.href);
                    return (
                        <li key={item.title}>
                            <Link
                                href={item.href}
                                onClick={onNavigate}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${active
                                        ? "bg-[#F07824] text-white shadow-md hover:bg-[#F07824]"
                                        : "text-green-50 hover:bg-white/10 hover:text-white"
                                    }`}
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                <span>{item.title}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
const DashboardSidebar = ({ onNavigate }) => {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = authClient.useSession();
    const [signingOut, setSigningOut] = useState(false);
    const user = session?.user;
    const role = navigationByRole[user?.role]
        ? user.role
        : "customer";
    const roleNavigation = navigationByRole[role];
    const handleSignOut = async () => {
        if (signingOut) return;
        try {
            setSigningOut(true);
            const { error } = await authClient.signOut();
            if (error) {
                toast.error(error.message || "Logout failed!");
                return;
            }
            toast.success("Signed out successfully!");
            router.push("/");
            router.refresh();
        } catch (error) {
            console.error("Logout error:", error);
            toast.error("Logout failed! Please try again.");
        } finally {
            setSigningOut(false);
        }
    };
    return (
        <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#174B35] text-white shadow-xl">
            <div className="flex-1 overflow-y-auto px-3 py-6">
                <NavSection
                    label={roleNavigation.label}
                    items={roleNavigation.items}
                    pathname={pathname}
                    onNavigate={onNavigate}
                />
            </div>
            <div className="border-t border-white/10 p-4">
                {user && (
                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/10 p-3">
                        <div className="avatar shrink-0">
                            <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#F07824] bg-[#E8F0EB]">
                                {user.image ? (
                                    <Image
                                        src={user.image}
                                        alt={user.name || "User"}
                                        width={40}
                                        height={40}
                                        unoptimized
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#174B35]">
                                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white">
                                {user.name || "CaterPro User"}
                            </p>
                            <p className="truncate text-xs text-green-200">
                                {user.email}
                            </p>
                            <span className="mt-1 inline-block rounded-full bg-[#F07824] px-2 py-0.5 text-[10px] font-bold capitalize text-white">
                                {role}
                            </span>
                        </div>
                    </div>
                )}
                <Link
                    href="/"
                    onClick={onNavigate}
                    className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-green-50 transition hover:bg-white/10 hover:text-white"
                >
                    <FiArrowLeft className="h-5 w-5" />
                    Back to Home
                </Link>
                {user && (
                    <button
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/15 hover:text-red-100 disabled:opacity-50"
                    >
                        {signingOut ? (
                            <span className="loading loading-spinner loading-sm" />
                        ) : (
                            <FiLogOut className="h-5 w-5" />
                        )}
                        {signingOut ? "Signing out..." : "Sign Out"}
                    </button>
                )}
                <p className="mt-4 text-center text-[10px] text-green-200/50">
                    © 2026 CaterPro. All rights reserved.
                </p>
            </div>
        </aside>
    );
};
export default DashboardSidebar;