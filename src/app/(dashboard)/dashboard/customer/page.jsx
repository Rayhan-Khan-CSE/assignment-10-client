"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    FiCalendar,
    FiClock,
    FiCheckCircle,
    FiDollarSign,
    FiClipboard,
    FiRefreshCw,
    FiArrowRight,
    FiPackage,
} from "react-icons/fi";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const CustomerPage = () => {
    const { data: session, isPending } = authClient.useSession();

    const [stats, setStats] = useState({
        totalBookings: 0,
        pendingRequests: 0,
        confirmedBookings: 0,
        completedEvents: 0,
        totalAmountPaid: 0,
    });

    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Format money
    const formatMoney = (amount) => {
        return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not provided";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // Get status badge style
    const getStatusStyle = (status) => {
        switch (status) {
            case "Pending":
                return "bg-orange-100 text-orange-700";
            case "Confirmed":
                return "bg-blue-100 text-blue-700";
            case "Preparation":
                return "bg-purple-100 text-purple-700";
            case "In Progress":
                return "bg-indigo-100 text-indigo-700";
            case "Completed":
                return "bg-green-100 text-green-700";
            case "Rejected":
                return "bg-red-100 text-red-700";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    // Fetch dashboard data
    const fetchDashboardData = async (signal) => {
        try {
            const response = await apiRequest(
                `${API_URL}/api/customer/dashboard`,
                {
                    method: "GET",
                    credentials: "include",
                    signal,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to load dashboard"
                );
            }

            setStats(
                result.stats || {
                    totalBookings: 0,
                    pendingRequests: 0,
                    confirmedBookings: 0,
                    completedEvents: 0,
                    totalAmountPaid: 0,
                }
            );

            setRecentBookings(result.recentBookings || []);
            setError("");

        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Customer Dashboard Error:", error);
                setError(error.message);
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    };

    // Load dashboard after session is ready
    useEffect(() => {
    if (isPending || !session?.user?.id) return;

    const controller = new AbortController();

    const timer = window.setTimeout(() => {
        fetchDashboardData(controller.signal);
    }, 0);

    return () => {
        window.clearTimeout(timer);
        controller.abort();
    };

}, [isPending, session?.user?.id]);
    // Refresh dashboard manually
    const handleRefresh = () => {
        setLoading(true);
        setError("");
        fetchDashboardData();
    };

    // Dashboard cards
    const overviewCards = [
        {
            title: "Total Bookings",
            value: stats.totalBookings,
            icon: FiClipboard,
            color: "bg-blue-50 text-blue-600",
            description: "All your booking requests",
        },
        {
            title: "Pending Requests",
            value: stats.pendingRequests,
            icon: FiClock,
            color: "bg-orange-50 text-[#F07824]",
            description: "Waiting for manager approval",
        },
        {
            title: "Confirmed Bookings",
            value: stats.confirmedBookings,
            icon: FiCalendar,
            color: "bg-purple-50 text-purple-600",
            description: "Approved and ongoing bookings",
        },
        {
            title: "Completed Events",
            value: stats.completedEvents,
            icon: FiCheckCircle,
            color: "bg-green-50 text-green-600",
            description: "Successfully completed events",
        },
        {
            title: "Total Amount Paid",
            value: formatMoney(stats.totalAmountPaid),
            icon: FiDollarSign,
            color: "bg-emerald-50 text-emerald-700",
            description: "Your successful payments",
        },
    ];

    // Session loading
    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
                    <p className="mt-3 text-sm text-gray-500">
                        Checking your account...
                    </p>
                </div>
            </div>
        );
    }

    // Login check
    if (!session?.user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center px-4">
                <div className="w-full max-w-md rounded-2xl border border-[#E8F0EB] bg-white p-8 text-center shadow-sm">
                    <FiClipboard className="mx-auto text-4xl text-[#174B35]" />

                    <h2 className="mt-4 text-xl font-bold text-[#174B35]">
                        Login Required
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Please sign in to access your customer dashboard.
                    </p>

                    <Link
                        href="/signin"
                        className="btn mt-6 h-11 min-h-11 rounded-xl border-none bg-[#F07824] px-6 text-white hover:bg-[#174B35]"
                    >
                        Sign In
                    </Link>
                </div>
            </div>
        );
    }

    // Dashboard loading
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
                    <p className="mt-3 text-sm text-gray-500">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-7xl space-y-7">

            {/* Dashboard Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-[#F07824]">
                        CUSTOMER PANEL
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold text-[#174B35] sm:text-3xl">
                        Dashboard Overview
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Welcome back, {session?.user?.name || "Customer"}!
                        Manage your catering bookings and track your events.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="btn h-11 min-h-11 w-fit rounded-xl border border-[#174B35] bg-white px-5 text-[#174B35] hover:bg-[#174B35] hover:text-white"
                >
                    <FiRefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        onClick={handleRefresh}
                        className="w-fit text-sm font-bold text-red-700 underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Statistics Cards */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-[#174B35]">
                        Your Booking Summary
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        A quick overview of your catering activities.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {overviewCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                                        <Icon size={24} />
                                    </div>

                                    <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174B35]">
                                        Overview
                                    </span>
                                </div>

                                <p className="mt-5 text-sm font-medium text-gray-500">
                                    {card.title}
                                </p>

                                <h3 className="mt-2 wrap-break-words text-2xl font-extrabold text-[#174B35] sm:text-3xl">
                                    {card.value}
                                </h3>

                                <p className="mt-2 text-xs text-gray-400">
                                    {card.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Recent Bookings */}
            <section className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-3 border-b border-[#E8F0EB] p-5 sm:flex-row sm:items-center sm:p-6">
                    <div>
                        <h2 className="text-lg font-bold text-[#174B35]">
                            Recent Bookings
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Keep track of your latest catering requests.
                        </p>
                    </div>

                    <Link
                        href="/dashboard/customer/bookings"
                        className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#F07824] transition hover:text-[#174B35]"
                    >
                        View All Bookings
                        <FiArrowRight size={17} />
                    </Link>
                </div>

                {/* Empty State */}
                {recentBookings.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F0EB] text-[#174B35]">
                            <FiPackage size={30} />
                        </div>

                        <h3 className="mt-4 font-bold text-[#174B35]">
                            No Bookings Yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                            You have not made any catering bookings yet.
                            Explore our catering packages and plan your next event.
                        </p>

                        <Link
                            href="/dashboard/customer/packages"
                            className="btn mt-5 h-11 min-h-11 rounded-xl border-none bg-[#F07824] px-5 text-white hover:bg-[#174B35]"
                        >
                            Explore Packages
                            <FiArrowRight size={17} />
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-188 text-left text-sm">
                            <thead className="bg-[#E8F0EB] text-[#174B35]">
                                <tr>
                                    <th className="px-5 py-4 font-bold">Package</th>
                                    <th className="px-5 py-4 font-bold">Event Date</th>
                                    <th className="px-5 py-4 font-bold">Guests</th>
                                    <th className="px-5 py-4 font-bold">Total Amount</th>
                                    <th className="px-5 py-4 font-bold">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#E8F0EB]">
                                {recentBookings.map((booking) => (
                                    <tr
                                        key={booking._id}
                                        className="transition hover:bg-[#FAFCFA]"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-gray-800">
                                                {booking.packageName || "Catering Package"}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-400">
                                                Booking ID: {String(booking._id).slice(-8)}
                                            </p>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                            {formatDate(booking.eventDate)}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {booking.guestCount || booking.numberOfGuests || "—"}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 font-bold text-[#174B35]">
                                            {formatMoney(booking.totalAmount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(booking.status)}`}
                                            >
                                                {booking.status || "Pending"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table Footer */}
                {recentBookings.length > 0 && (
                    <div className="flex flex-col justify-between gap-2 border-t border-[#E8F0EB] bg-[#FAFCFA] px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-xs text-gray-500">
                            Showing your latest {recentBookings.length} bookings.
                        </p>

                        <Link
                            href="/dashboard/customer/bookings"
                            className="inline-flex w-fit items-center gap-1 text-xs font-bold text-[#174B35] hover:text-[#F07824]"
                        >
                            Manage Bookings
                            <FiArrowRight size={14} />
                        </Link>
                    </div>
                )}
            </section>

            {/* Quick Actions */}
            <section>
                <h2 className="mb-4 text-lg font-bold text-[#174B35]">
                    Quick Actions
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <Link
                        href="/dashboard/customer/packages"
                        className="group flex items-center gap-4 rounded-2xl border border-[#E8F0EB] bg-white p-5 transition hover:border-[#F07824] hover:shadow-md"
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EB] text-[#174B35] transition group-hover:bg-[#174B35] group-hover:text-white">
                            <FiPackage size={24} />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-bold text-[#174B35]">
                                Explore Catering Packages
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                Find the perfect package for your event.
                            </p>
                        </div>

                        <FiArrowRight className="text-[#F07824]" size={20} />
                    </Link>

                    <Link
                        href="/dashboard/customer/bookings"
                        className="group flex items-center gap-4 rounded-2xl border border-[#E8F0EB] bg-white p-5 transition hover:border-[#F07824] hover:shadow-md"
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F07824] transition group-hover:bg-[#F07824] group-hover:text-white">
                            <FiCalendar size={24} />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-bold text-[#174B35]">
                                My Bookings
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                View and track your booking requests.
                            </p>
                        </div>

                        <FiArrowRight className="text-[#F07824]" size={20} />
                    </Link>

                </div>
            </section>

        </div>
    );
};

export default CustomerPage;
