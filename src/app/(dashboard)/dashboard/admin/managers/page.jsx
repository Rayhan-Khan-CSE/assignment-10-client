"use client";
import { apiRequest } from "@/lib/api";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

import {
  FiUsers,
  FiSearch,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiPackage,
  FiCalendar,
  FiMail,
  FiRefreshCw,
  FiAlertCircle,
  FiUserCheck,
  FiMapPin,
  FiDollarSign,
  FiX,
} from "react-icons/fi";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminManagersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [updatingId, setUpdatingId] = useState("");
  const [selectedManager, setSelectedManager] = useState(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Fetch all managers
  const fetchManagers = useCallback(async (signal) => {
    try {
      setError("");

      const response = await apiRequest(
        `${API_URL}/api/admin/managers`,
        {
          method: "GET",
          credentials: "include",
          signal,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load managers"
        );
      }

      setManagers(result.managers || []);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Fetch Managers Error:", error);
        setError(error.message || "Something went wrong");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Load managers after admin authentication
  useEffect(() => {
    if (isPending) return;
    if (!session?.user?.id) return;
    if (session.user.role !== "admin") return;

    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchManagers(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    isPending,
    session?.user?.id,
    session?.user?.role,
    fetchManagers,
  ]);

  // Refresh managers
  const handleRefresh = () => {
    setLoading(true);
    fetchManagers();
  };

  // Activate or deactivate manager
  const handleStatusChange = async (manager) => {
    const newStatus = !manager.isActive;

    const action = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${manager.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(manager._id);

      const response = await apiRequest(
        `${API_URL}/api/admin/managers/${manager._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            isActive: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update manager"
        );
      }

      // Update manager status without reloading the page
      setManagers((previousManagers) =>
        previousManagers.map((item) =>
          item._id === manager._id
            ? { ...item, isActive: newStatus }
            : item
        )
      );

      // Update selected manager details if open
      setSelectedManager((previous) =>
        previous?._id === manager._id
          ? { ...previous, isActive: newStatus }
          : previous
      );

    } catch (error) {
      console.error("Manager Status Error:", error);
      window.alert(error.message || "Something went wrong");
    } finally {
      setUpdatingId("");
    }
  };

  // View manager details
  const handleViewDetails = async (managerId) => {
    try {
      setSelectedManager(null);
      setDetailsError("");
      setDetailsLoading(true);

      const response = await apiRequest(
        `${API_URL}/api/admin/managers/${managerId}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load manager details"
        );
      }

      setSelectedManager({
        ...result.manager,
        packages: result.packages || [],
        bookings: result.bookings || [],
      });

    } catch (error) {
      console.error("Manager Details Error:", error);
      setDetailsError(
        error.message || "Failed to load manager details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Search and filter managers
  const filteredManagers = managers.filter((manager) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (manager.name || "").toLowerCase().includes(searchText) ||
      (manager.email || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && manager.isActive) ||
      (filter === "inactive" && !manager.isActive);

    return matchesSearch && matchesFilter;
  });

  // Statistics
  const totalManagers = managers.length;

  const activeManagers = managers.filter(
    (manager) => manager.isActive
  ).length;

  const inactiveManagers = totalManagers - activeManagers;

  // Loading state
  if (isPending || loading) {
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
            Login to access this page.
          </p>
        </div>
      </div>
    );
  }

  // Admin check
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

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">

      {/* Page Heading */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="mb-2 text-sm font-semibold text-[#F07824]">
            ADMIN PANEL
          </p>

          <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
            Manage Catering Managers
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View, authorize and manage catering manager accounts.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="flex w-fit items-center gap-2 rounded-lg border border-[#174B35] px-4 py-2.5 text-sm font-semibold text-[#174B35] transition hover:bg-[#E8F0EB]"
        >
          <FiRefreshCw />
          Refresh
        </button>

      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Managers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#174B35]">
                {totalManagers}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <FiUsers className="text-2xl" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Active Managers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {activeManagers}
              </h2>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <FiUserCheck className="text-2xl" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Inactive Managers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {inactiveManagers}
              </h2>
            </div>

            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <FiXCircle className="text-2xl" />
            </div>
          </div>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="mb-6 rounded-xl border border-[#E8F0EB] bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div className="relative w-full md:max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              placeholder="Search by manager name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#174B35] focus:ring-2 focus:ring-[#174B35]/10"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#174B35] md:w-48"
          >
            <option value="all">All Managers</option>
            <option value="active">Active Managers</option>
            <option value="inactive">Inactive Managers</option>
          </select>

        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Manager List Heading */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-800">
          Registered Managers
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Showing {filteredManagers.length} of {totalManagers} managers.
        </p>
      </div>

      {/* Manager Cards */}
      {filteredManagers.length === 0 ? (
        <div className="rounded-xl border border-[#E8F0EB] bg-white px-5 py-12 text-center">
          <FiUsers className="mx-auto mb-3 text-4xl text-gray-300" />

          <h3 className="font-semibold text-gray-700">
            No Managers Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {filteredManagers.map((manager) => (
            <div
              key={manager._id}
              className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >

              {/* Manager Information */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] text-xl font-bold text-[#174B35]">
                    {manager.image ? (
                      <Image
                        src={manager.image}
                        alt={manager.name || "Manager"}
                        width={56}
                        height={56}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      (manager.name || "M").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-gray-800">
                      {manager.name}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-gray-500">
                      <FiMail className="shrink-0" />
                      {manager.email}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        manager.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {manager.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                </div>

                <div className="flex shrink-0 items-center gap-2">

                  <button
                    onClick={() => handleViewDetails(manager._id)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#174B35] px-3 py-2 text-xs font-semibold text-[#174B35] transition hover:bg-[#E8F0EB]"
                  >
                    <FiEye />
                    Details
                  </button>

                </div>

              </div>

              {/* Package and Booking Count */}
              <div className="mt-6 grid grid-cols-2 gap-3">

                <div className="rounded-lg bg-[#FAFCFA] p-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <FiPackage />
                    <span className="text-xs">
                      Packages
                    </span>
                  </div>

                  <p className="mt-2 text-xl font-bold text-[#174B35]">
                    {manager.totalPackages}
                  </p>
                </div>

                <div className="rounded-lg bg-[#FAFCFA] p-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <FiCalendar />
                    <span className="text-xs">
                      Bookings
                    </span>
                  </div>

                  <p className="mt-2 text-xl font-bold text-[#174B35]">
                    {manager.totalBookings}
                  </p>
                </div>

              </div>

              {/* Activate / Deactivate */}
              <div className="mt-5 border-t border-gray-100 pt-4">

                <button
                  onClick={() => handleStatusChange(manager)}
                  disabled={updatingId === manager._id}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    manager.isActive
                      ? "bg-red-50 text-red-600 hover:bg-red-100"
                      : "bg-[#174B35] text-white hover:bg-[#103c2a]"
                  }`}
                >
                  {updatingId === manager._id ? (
                    <span className="loading loading-spinner loading-sm"></span>
                  ) : manager.isActive ? (
                    <>
                      <FiXCircle />
                      Deactivate Account
                    </>
                  ) : (
                    <>
                      <FiCheckCircle />
                      Activate / Authorize Account
                    </>
                  )}
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

      {/* Manager Details Modal */}
      {(selectedManager || detailsLoading || detailsError) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={() => {
            if (!detailsLoading) {
              setSelectedManager(null);
              setDetailsError("");
            }
          }}
        >

          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#174B35]">
                Manager Details
              </h2>

              <button
                onClick={() => {
                  setSelectedManager(null);
                  setDetailsError("");
                }}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-16">
                <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
              </div>
            ) : detailsError ? (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                {detailsError}
              </div>
            ) : selectedManager && (
              <div className="space-y-6">

                {/* Profile */}
                <div className="flex flex-col items-center gap-3 rounded-xl bg-[#FAFCFA] p-5 text-center sm:flex-row sm:text-left">

                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] text-2xl font-bold text-[#174B35]">
                    {selectedManager.image ? (
                      <Image
                        src={selectedManager.image}
                        alt={selectedManager.name || "Manager"}
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      (selectedManager.name || "M").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {selectedManager.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedManager.email}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedManager.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {selectedManager.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                </div>

                {/* Package List */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                    <FiPackage className="text-[#F07824]" />
                    Catering Packages ({selectedManager.packages.length})
                  </h3>

                  {selectedManager.packages.length === 0 ? (
                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      No packages found.
                    </p>
                  ) : (
                    <div className="space-y-3">

                      {selectedManager.packages.map((item) => (
                        <div
                          key={item._id}
                          className="rounded-lg border border-gray-100 p-4"
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row">

                            <div>
                              <h4 className="font-semibold text-gray-800">
                                {item.packageName || "Unnamed Package"}
                              </h4>

                              <p className="mt-1 text-xs text-gray-500">
                                {item.category || "Catering Package"}
                              </p>
                            </div>

                            <p className="font-bold text-[#174B35]">
                              ৳ {Number(item.pricePerPerson || 0).toLocaleString("en-BD")} / person
                            </p>

                          </div>

                          <p className="mt-2 text-xs text-gray-500">
                            Status: {item.isAvailable === false ? "Unavailable" : "Available"}
                          </p>
                        </div>
                      ))}

                    </div>
                  )}
                </div>

                {/* Booking List */}
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
                    <FiCalendar className="text-[#F07824]" />
                    Associated Bookings ({selectedManager.bookings.length})
                  </h3>

                  {selectedManager.bookings.length === 0 ? (
                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      No bookings found.
                    </p>
                  ) : (
                    <div className="space-y-3">

                      {selectedManager.bookings.map((booking) => (
                        <div
                          key={booking._id}
                          className="rounded-lg border border-gray-100 p-4"
                        >

                          <div className="flex flex-col justify-between gap-2 sm:flex-row">

                            <div>
                              <h4 className="font-semibold text-gray-800">
                                {booking.packageName || "Catering Booking"}
                              </h4>

                              <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                                <FiMapPin />
                                {booking.eventLocation || "Location not provided"}
                              </p>
                            </div>

                            <span className="h-fit w-fit rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174B35]">
                              {booking.status || "Pending"}
                            </span>

                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">

                            <span>
                              Guests: {booking.guestCount || 0}
                            </span>

                            <span>
                              Date:{" "}
                              {booking.eventDate
                                ? new Date(booking.eventDate).toLocaleDateString("en-GB")
                                : "Not provided"}
                            </span>

                            <span className="flex items-center gap-1 font-semibold text-[#174B35]">
                              <FiDollarSign />
                              ৳ {Number(booking.totalAmount || 0).toLocaleString("en-BD")}
                            </span>

                          </div>

                        </div>
                      ))}

                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
