
"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
const UserDetails = () => {
    const { data: session } = authClient.useSession();
    const user = session?.user;
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dashboardRoute = `/dashboard/${user?.role || "customer"}`;
    const handleLogout = async () => {
        if (loading) return;
        try {
            setLoading(true);
            const { error } = await authClient.signOut();
            if (error) {
                toast.error(error.message || "Logout failed!");
                return;
            }
            setOpen(false);
            toast.success("Logged out successfully!");
            router.push("/login");
            router.refresh();
        } catch (error) {
            console.error("Logout error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    const closeDropdown = () => {
        setOpen(false);
    };
    return (
        <div className="relative w-full lg:w-auto">
            {user ? (
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        aria-expanded={open}
                        aria-label="Open profile menu"
                        className="flex w-full items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-3 py-2 transition-all duration-200 hover:bg-white/20 lg:w-auto lg:rounded-full"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/50 bg-[#E8F0EB]">
                            {user.image ? (
                                <Image
                                    src={user.image}
                                    alt="User profile"
                                    width={40}
                                    height={40}
                                    className="h-full w-full object-cover"
                                    unoptimized
                                />
                            ) : (
                                <span className="text-lg font-bold text-[#174B35]">
                                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                                </span>
                            )}
                        </div>
                        <span className="flex-1 truncate text-left text-sm font-semibold text-white lg:max-w-28">
                            {user.name || "My Account"}
                        </span>
                        <span
                            className={`text-xs text-white transition-transform duration-200 ${
                                open ? "rotate-180" : ""
                            }`}
                        >
                            ▼
                        </span>
                    </button>
                    {open && (
                        <>
                            <button
                                type="button"
                                onClick={closeDropdown}
                                aria-label="Close profile menu"
                                className="fixed inset-0 z-40 cursor-default"
                            />
                            <div className="absolute right-0 top-full z-50 mt-3 w-full min-w-64 overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-xl lg:w-72">
                                <div className="bg-[#174B35] px-5 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/50 bg-[#E8F0EB]">
                                            {user.image ? (
                                                <Image
                                                    src={user.image}
                                                    alt="User profile"
                                                    width={48}
                                                    height={48}
                                                    className="h-full w-full object-cover"
                                                    unoptimized
                                                />
                                            ) : (
                                                <span className="text-xl font-bold text-[#174B35]">
                                                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                                                </span>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-bold text-white">
                                                {user.name || "CaterPro User"}
                                            </h3>
                                            <p className="mt-1 break-all text-xs text-green-100">
                                                {user.email}
                                            </p>
                                            <span className="mt-2 inline-block rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                                                {user.role || "Customer"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-1 p-2.5">
                                    <Link
                                        href={dashboardRoute}
                                        onClick={closeDropdown}
                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#E8F0EB] hover:text-[#174B35]"
                                    >
                                        <span className="text-lg">▦</span>
                                        Dashboard
                                    </Link>
                                    <Link
                                        href={`${dashboardRoute}/profile`}
                                        onClick={closeDropdown}
                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#E8F0EB] hover:text-[#174B35]"
                                    >
                                        <span className="text-lg">⚙</span>
                                        Profile Settings
                                    </Link>
                                </div>
                                <div className="border-t border-[#E8F0EB] p-2.5">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        disabled={loading}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <span className="text-lg">↪</span>
                                        {loading ? "Logging out..." : "Logout"}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            ) : (
                <div className="flex w-full items-center gap-3 lg:w-auto">
                    <Link
                        href="/login"
                        className="btn h-11 min-h-11 flex-1 rounded-full border border-white/70 bg-transparent px-5 text-sm font-semibold text-white hover:border-white hover:bg-white hover:text-[#174B35] lg:flex-none"
                    >
                        Login
                    </Link>
                    <Link
                        href="/register"
                        className="btn h-11 min-h-11 flex-1 rounded-full border-none bg-[#F07824] px-5 text-sm font-semibold text-white shadow-sm hover:bg-white hover:text-[#174B35] lg:flex-none"
                    >
                        Register
                    </Link>
                </div>
            )}
        </div>
    );
};
export default UserDetails;
