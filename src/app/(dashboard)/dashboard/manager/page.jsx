"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  FiPackage,
  FiClipboard,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiClock,
  FiArrowUpRight,
  FiRefreshCw,
  FiTrendingUp,
  FiCreditCard,
} from "react-icons/fi";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatMoney = (amount) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const ManagerPage = () => {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState({
    totalPackages: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    totalRevenue: 0,
    awaitingPayment: 0,
    totalRevenueReceived: 0,
    successfulTransactions: 0,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data when the session becomes available
  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.id) return;

    let ignore = false;

    const loadDashboard = async () => {
      try {
        const response = await apiRequest(
          `${API_URL}/api/manager/dashboard`,
          {
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load dashboard"
          );
        }

        if (!ignore) {
          setStats(result.stats);
          setRecentBookings(result.recentBookings || []);
          setError("");
        }
      } catch (error) {
        if (!ignore) {
          console.error("Dashboard error:", error);
          setError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [isPending, session?.user?.id]);

  // Manual refresh function
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `${API_URL}/api/manager/dashboard`,
        {
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load dashboard"
        );
      }

      setStats(result.stats);
      setRecentBookings(result.recentBookings || []);
    } catch (error) {
      console.error("Dashboard error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const overviewCards = [
    {
      title: "Total Packages",
      value: stats.totalPackages,
      icon: FiPackage,
      color: "bg-blue-50 text-blue-600",
      link: "/dashboard/manager/packages",
    },
    {
      title: "Booking Requests",
      value: stats.totalBookings,
      icon: FiClipboard,
      color: "bg-orange-50 text-[#F07824]",
      link: "/dashboard/manager/bookings",
    },
    {
      title: "Confirmed Bookings",
      value: stats.confirmedBookings,
      icon: FiCalendar,
      color: "bg-purple-50 text-purple-600",
      link: "/dashboard/manager/events",
    },
    {
      title: "Completed Events",
      value: stats.completedEvents,
      icon: FiCheckCircle,
      color: "bg-green-50 text-green-600",
      link: "/dashboard/manager/events",
    },
    {
      title: "Total Revenue",
      value: formatMoney(stats.totalRevenue),
      icon: FiDollarSign,
      color: "bg-indigo-50 text-indigo-600",
      link: "/dashboard/manager/payments",
    },
    {
      title: "Awaiting Payment",
      value: stats.awaitingPayment,
      icon: FiClock,
      color: "bg-red-50 text-red-500",
      link: "/dashboard/manager/payments",
    },
  ];

  // Loading state
  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
      </div>
    );
  }

  // Session check
  if (!session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-center text-gray-500">
          Please sign in to access the manager dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-[#F07824]">
            MANAGER PANEL
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#174B35] sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Welcome back, {session?.user?.name || "Manager"}!
            Here is your business overview.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="btn h-11 min-h-11 rounded-xl border-[#174B35] bg-white px-5 text-[#174B35] hover:bg-[#174B35] hover:text-white"
        >
          <FiRefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}

          <button
            onClick={fetchDashboardData}
            className="ml-3 font-bold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Overview Cards */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#174B35]">
            Business Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your catering business at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {overviewCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                href={card.link}
                key={card.title}
                className="group rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#174B35]/30 hover:shadow-lg sm:p-6"
              >
                <div className="flex items-center justify-between">

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <FiArrowUpRight
                    className="text-gray-400 transition group-hover:text-[#F07824]"
                    size={21}
                  />

                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <h3 className="mt-2 wrap-break-words text-2xl font-extrabold text-[#174B35]">
                  {card.value}
                </h3>

              </Link>
            );
          })}

        </div>
      </section>

      {/* Payment & Revenue Overview */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#174B35]">
            Payment & Revenue Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Track your actual earnings and successful payments.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          {/* Received Revenue */}
          <div className="rounded-2xl bg-[#174B35] p-6 text-white shadow-md">

            <div className="flex items-center justify-between">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <FiTrendingUp size={25} className="text-[#F07824]" />
              </div>

              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-green-100">
                Received
              </span>

            </div>

            <p className="mt-6 text-sm text-green-100">
              Total Revenue Received
            </p>

            <h3 className="mt-2 text-3xl font-extrabold">
              {formatMoney(stats.totalRevenueReceived)}
            </h3>

            <p className="mt-3 text-xs text-green-100">
              Total money from successful transactions.
            </p>

          </div>

          {/* Successful Transactions */}
          <div className="rounded-2xl border border-[#E8F0EB] bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#F07824]">
                <FiCreditCard size={25} />
              </div>

              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                Successful
              </span>

            </div>

            <p className="mt-6 text-sm text-gray-500">
              Successful Transactions
            </p>

            <h3 className="mt-2 text-3xl font-extrabold text-[#174B35]">
              {stats.successfulTransactions}
            </h3>

            <p className="mt-3 text-xs text-gray-500">
              Number of verified successful payments.
            </p>

          </div>

        </div>

        <div className="mt-5">
          <Link
            href="/dashboard/manager/payments"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#174B35] transition hover:text-[#F07824]"
          >
            View Payment Details
            <FiArrowUpRight size={17} />
          </Link>
        </div>

      </section>

      {/* Recent Booking Requests */}
      <section className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-[#E8F0EB] p-5 sm:flex-row sm:items-center sm:p-6">

          <div>
            <h2 className="text-lg font-bold text-[#174B35]">
              Recent Booking Requests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Latest bookings from your customers.
            </p>
          </div>

          <Link
            href="/dashboard/manager/bookings"
            className="text-sm font-bold text-[#F07824] hover:text-[#174B35]"
          >
            View All →
          </Link>

        </div>

        {recentBookings.length === 0 ? (

          <div className="px-5 py-12 text-center">

            <FiClipboard
              size={35}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-3 font-bold text-[#174B35]">
              No Booking Requests Yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Your customer bookings will appear here.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-163 text-left">

              <thead className="bg-[#FAFCFA] text-xs uppercase text-gray-500">

                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Package</th>
                  <th className="px-6 py-4">Event Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-[#E8F0EB]">

                {recentBookings.map((booking) => (

                  <tr
                    key={booking._id}
                    className="text-sm transition hover:bg-[#FAFCFA]"
                  >

                    <td className="px-6 py-4 font-semibold text-gray-700">
                      {booking.customerName || "Customer"}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {booking.packageName || "Catering Package"}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {booking.eventDate
                        ? new Date(booking.eventDate).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td className="px-6 py-4 font-bold text-[#174B35]">
                      {formatMoney(booking.totalAmount)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#F07824]">
                        {booking.status || "Pending"}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* Quick Actions */}
      <section>

        <h2 className="mb-4 text-lg font-bold text-[#174B35]">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <Link
            href="/dashboard/manager/packages"
            className="flex items-center gap-4 rounded-xl border border-[#E8F0EB] bg-white p-5 transition hover:border-[#F07824] hover:shadow-md"
          >
            <FiPackage className="text-[#F07824]" size={25} />

            <div>
              <h3 className="font-bold text-[#174B35]">
                Manage Packages
              </h3>

              <p className="text-xs text-gray-500">
                Create and update packages
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/bookings"
            className="flex items-center gap-4 rounded-xl border border-[#E8F0EB] bg-white p-5 transition hover:border-[#F07824] hover:shadow-md"
          >
            <FiClipboard className="text-[#F07824]" size={25} />

            <div>
              <h3 className="font-bold text-[#174B35]">
                Manage Bookings
              </h3>

              <p className="text-xs text-gray-500">
                Review customer requests
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/events"
            className="flex items-center gap-4 rounded-xl border border-[#E8F0EB] bg-white p-5 transition hover:border-[#F07824] hover:shadow-md"
          >
            <FiCalendar className="text-[#F07824]" size={25} />

            <div>
              <h3 className="font-bold text-[#174B35]">
                Manage Events
              </h3>

              <p className="text-xs text-gray-500">
                Track event progress
              </p>
            </div>
          </Link>

        </div>

      </section>

    </div>
  );
};

export default ManagerPage;
