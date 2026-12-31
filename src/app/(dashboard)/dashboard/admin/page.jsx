"use client";
import { apiRequest } from "@/lib/api";

import { useCallback, useEffect, useState } from "react";
import {
  FiUsers,
  FiUserCheck,
  FiPackage,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiRefreshCw,
  FiTrendingUp,
  FiAlertCircle,
} from "react-icons/fi";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Dashboard statistics cards
const dashboardCards = [
  {
    title: "Total Customers",
    key: "totalCustomers",
    icon: FiUsers,
    description: "Registered customers",
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Catering Managers",
    key: "totalManagers",
    icon: FiUserCheck,
    description: "Registered managers",
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Catering Packages",
    key: "totalPackages",
    icon: FiPackage,
    description: "Available packages",
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Total Bookings",
    key: "totalBookings",
    icon: FiCalendar,
    description: "All booking requests",
    color: "bg-cyan-100 text-cyan-600",
  },
  {
    title: "Completed Events",
    key: "totalCompletedEvents",
    icon: FiCheckCircle,
    description: "Successfully completed",
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Total Revenue",
    key: "totalRevenue",
    icon: FiDollarSign,
    description: "Successfully received payments",
    color: "bg-emerald-100 text-emerald-600",
    isCurrency: true,
  },
];

// Default statistics
const defaultStatistics = {
  totalCustomers: 0,
  totalManagers: 0,
  totalPackages: 0,
  totalBookings: 0,
  totalCompletedEvents: 0,
  totalRevenue: 0,
};

export default function AdminDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [statistics, setStatistics] = useState(defaultStatistics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch admin dashboard statistics
  const fetchDashboardData = useCallback(async (signal) => {
    try {
      setError("");

      const response = await apiRequest(
        `${API_URL}/api/admin/dashboard`,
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

      // Update dashboard statistics
      setStatistics({
        ...defaultStatistics,
        ...result.statistics,
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Admin Dashboard Error:", error);

        setError(
          error.message || "Something went wrong"
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Load dashboard data after authentication
  useEffect(() => {
    if (isPending) return;

    if (!session?.user?.id) return;

    if (session.user.role !== "admin") return;

    const controller = new AbortController();

    // Delay the API call to avoid synchronous effect updates
    const timer = setTimeout(() => {
      fetchDashboardData(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    isPending,
    session?.user?.id,
    session?.user?.role,
    fetchDashboardData,
  ]);

  // Refresh dashboard data
  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardData();
  };

  // Session loading
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
      </div>
    );
  }

  // Login check
  if (!session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="text-center">
          <FiAlertCircle className="mx-auto mb-3 text-4xl text-orange-500" />

          <h2 className="text-xl font-bold text-gray-800">
            Please Login First
          </h2>

          <p className="mt-2 text-gray-500">
            Login to access the admin dashboard.
          </p>
        </div>
      </div>
    );
  }

  // Admin role check
  if (session.user.role !== "admin") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="text-center">
          <FiAlertCircle className="mx-auto mb-3 text-4xl text-red-500" />

          <h2 className="text-xl font-bold text-gray-800">
            Access Denied
          </h2>

          <p className="mt-2 text-gray-500">
            Only administrators can access this page.
          </p>
        </div>
      </div>
    );
  }

  // Dashboard loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="max-w-md text-center">
          <FiAlertCircle className="mx-auto mb-3 text-4xl text-red-500" />

          <h2 className="text-xl font-bold text-gray-800">
            Failed to Load Dashboard
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error}
          </p>

          <button
            onClick={handleRefresh}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103c2a]"
          >
            <FiRefreshCw />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">

      {/* Dashboard Heading */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="mb-2 text-sm font-semibold text-[#F07824]">
            ADMIN PANEL
          </p>

          <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Welcome back! Here is what is happening on CaterPro.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="flex w-fit items-center justify-center gap-2 rounded-lg border border-[#174B35] px-4 py-2.5 text-sm font-semibold text-[#174B35] transition hover:bg-[#E8F0EB]"
        >
          <FiRefreshCw />
          Refresh Data
        </button>

      </div>

      {/* Welcome Section */}
      <div className="mb-8 overflow-hidden rounded-2xl bg-[#174B35] p-5 text-white shadow-sm sm:p-7">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-green-100">
              <FiTrendingUp />
              Platform Overview
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Welcome to CaterPro Admin!
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-green-100">
              Manage your catering platform, monitor bookings,
              and keep track of business performance from one place.
            </p>
          </div>

          <div className="hidden h-20 w-20 items-center justify-center rounded-full bg-white/10 sm:flex">
            <FiTrendingUp className="text-4xl text-[#F07824]" />
          </div>

        </div>
      </div>

      {/* Statistics Heading */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-800">
          Platform Statistics
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          A quick overview of your platform activities.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        {dashboardCards.map((card) => {
          const Icon = card.icon;
          const value = statistics[card.key] ?? 0;

          return (
            <div
              key={card.key}
              className="group rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6"
            >

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold text-[#174B35] sm:text-3xl">
                    {card.isCurrency
                      ? `৳ ${Number(value).toLocaleString("en-BD")}`
                      : Number(value).toLocaleString("en-BD")}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon className="text-2xl" />
                </div>

              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">
                  {card.description}
                </p>
              </div>

            </div>
          );
        })}

      </div>

      {/* Bottom Information */}
      <div className="mt-8 rounded-xl border border-[#E8F0EB] bg-white p-5 sm:p-6">

        <div className="flex items-start gap-3">

          <div className="rounded-lg bg-[#E8F0EB] p-3 text-[#174B35]">
            <FiCheckCircle className="text-xl" />
          </div>

          <div>
            <h3 className="font-bold text-gray-800">
              Platform Performance
            </h3>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Your dashboard statistics are collected from the
              CaterPro database. Revenue includes successful
              transactions only.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
