"use client";

import { apiRequest } from "@/lib/api";
import { useEffect, useState } from "react";
import {
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiEye,
  FiCheck,
  FiX,
  FiSearch,
  FiPackage,
  FiClock,
} from "react-icons/fi";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const ManageBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  // Load manager bookings
  useEffect(() => {
    const controller = new AbortController();

    const fetchBookings = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await apiRequest(
          `${API_URL}/api/manager/bookings`,
          {
            credentials: "include",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load bookings");
        }

        setBookings(result.bookings || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Load bookings:", error);
          toast.error(error.message || "Failed to load bookings");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => controller.abort();
  }, []);

  // Accept or reject booking
  const updateBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingId(bookingId);

      const response = await apiRequest(
        `${API_URL}/api/manager/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update booking");
      }

      // Update booking list
      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status }
            : booking
        )
      );

      // Update selected booking modal
      setSelectedBooking((previousBooking) =>
        previousBooking?._id === bookingId
          ? { ...previousBooking, status }
          : previousBooking
      );

      // Show success toast
      if (status === "Confirmed") {
        toast.success(result.message || "Booking accepted successfully!");
      } else if (status === "Rejected") {
        toast.success(result.message || "Booking rejected successfully!");
      }
    } catch (error) {
      console.error("Update booking:", error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setUpdatingId("");
    }
  };

  // Search and filter
  const filteredBookings = bookings.filter((booking) => {
    const customerName =
      booking.customerName || booking.customer?.name || "";

    const packageName =
      booking.packageName || booking.package?.packageName || "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      customerName.toLowerCase().includes(searchText) ||
      packageName.toLowerCase().includes(searchText) ||
      (booking.eventType || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => booking.status === "Rejected"
  ).length;

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not provided";

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
      return "Not provided";
    }

    return formattedDate.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status style
  const getStatusStyle = (status) => {
    if (status === "Confirmed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-orange-100 text-orange-700";
  };

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">
      {/* Page Heading */}
      <div className="mb-7">
        <p className="mb-2 text-sm font-medium text-[#F07824]">
          MANAGER DASHBOARD
        </p>

        <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
          Manage Booking Requests
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Review customer booking requests and manage their status.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Bookings</p>
              <h2 className="mt-2 text-2xl font-bold text-[#174B35]">
                {bookings.length}
              </h2>
            </div>

            <div className="rounded-lg bg-[#E8F0EB] p-3 text-[#174B35]">
              <FiCalendar size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Requests</p>
              <h2 className="mt-2 text-2xl font-bold text-orange-600">
                {pendingCount}
              </h2>
            </div>

            <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
              <FiClock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Confirmed Bookings</p>
              <h2 className="mt-2 text-2xl font-bold text-green-700">
                {confirmedCount}
              </h2>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <FiCheck size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#E8F0EB] bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            placeholder="Search customer, package or event..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#174B35]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#174B35]"
        >
          <option value="All">All Bookings</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Booking List */}
      <div className="overflow-hidden rounded-xl border border-[#E8F0EB] bg-white shadow-sm">
        <div className="border-b border-[#E8F0EB] p-5">
          <h2 className="text-lg font-bold text-[#174B35]">
            Customer Booking Requests
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review booking information and respond to pending requests.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <FiCalendar className="mx-auto mb-3 text-4xl text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No bookings found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No booking requests match your search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
            {filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-xl border border-[#E8F0EB] p-4 transition hover:shadow-md sm:p-5"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      {booking.customerName ||
                        booking.customer?.name ||
                        "Customer"}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {booking.customerEmail ||
                        booking.customer?.email ||
                        "Email not provided"}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      booking.status
                    )}`}
                  >
                    {booking.status || "Pending"}
                  </span>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <FiPackage className="shrink-0 text-[#F07824]" />
                    <span>
                      {booking.packageName ||
                        booking.package?.packageName ||
                        "Package not specified"}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <FiCalendar className="shrink-0 text-[#F07824]" />
                    {formatDate(booking.eventDate)}
                  </p>

                  <p className="flex items-center gap-2">
                    <FiMapPin className="shrink-0 text-[#F07824]" />
                    <span>
                      {booking.eventLocation ||
                        booking.location ||
                        "Location not provided"}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <FiUsers className="shrink-0 text-[#F07824]" />
                    {booking.guestCount || 0} Guests
                  </p>
                </div>

                <div className="my-4 flex items-center justify-between rounded-lg bg-[#E8F0EB] p-3">
                  <span className="text-sm font-medium text-[#174B35]">
                    Total Booking Amount
                  </span>

                  <span className="font-bold text-[#174B35]">
                    ৳{Number(booking.totalAmount || 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#174B35] px-3 py-2.5 text-sm font-semibold text-[#174B35] hover:bg-[#E8F0EB]"
                  >
                    <FiEye /> View Details
                  </button>

                  {booking.status === "Pending" && (
                    <>
                      <button
                        onClick={() =>
                          updateBookingStatus(booking._id, "Confirmed")
                        }
                        disabled={updatingId === booking._id}
                        className="flex items-center justify-center gap-1 rounded-lg bg-[#174B35] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#103b29] disabled:opacity-50"
                      >
                        <FiCheck />
                        {updatingId === booking._id ? "Updating..." : "Accept"}
                      </button>

                      <button
                        onClick={() =>
                          updateBookingStatus(booking._id, "Rejected")
                        }
                        disabled={updatingId === booking._id}
                        className="flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <FiX />
                        {updatingId === booking._id ? "Updating..." : "Reject"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h2 className="text-xl font-bold text-[#174B35]">
                  Booking Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Complete customer booking information
                </p>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Booking Status */}
              <div className="rounded-lg bg-[#E8F0EB] p-4">
                <p className="text-sm text-gray-500">Booking Status</p>

                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    selectedBooking.status
                  )}`}
                >
                  {selectedBooking.status || "Pending"}
                </span>
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-gray-500">Name:</span>{" "}
                    {selectedBooking.customerName ||
                      selectedBooking.customer?.name ||
                      "Not provided"}
                  </p>

                  <p>
                    <span className="text-gray-500">Email:</span>{" "}
                    {selectedBooking.customerEmail ||
                      selectedBooking.customer?.email ||
                      "Not provided"}
                  </p>
                </div>
              </div>

              {/* Event Information */}
              <div className="border-t pt-4">
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Event Information
                </h3>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-gray-500">Event Date:</span>{" "}
                    {formatDate(selectedBooking.eventDate)}
                  </p>

                  <p>
                    <span className="text-gray-500">Location:</span>{" "}
                    {selectedBooking.eventLocation ||
                      selectedBooking.location ||
                      "Not provided"}
                  </p>

                  <p>
                    <span className="text-gray-500">Guest Count:</span>{" "}
                    {selectedBooking.guestCount || 0}
                  </p>
                </div>

                {selectedBooking.specialRequirements && (
                  <p className="mt-3 text-sm">
                    <span className="text-gray-500">
                      Special Requirements:
                    </span>{" "}
                    {selectedBooking.specialRequirements}
                  </p>
                )}
              </div>

              {/* Selected Catering Package */}
              <div className="border-t pt-4">
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Selected Catering Package
                </h3>

                <div className="rounded-lg border border-[#E8F0EB] p-4">
                  <p className="font-semibold text-[#174B35]">
                    {selectedBooking.packageName ||
                      selectedBooking.package?.packageName ||
                      "Package not specified"}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Price per person: ৳
                    {Number(selectedBooking.pricePerPerson || 0).toLocaleString()}
                  </p>

                  <div className="mt-4">
                    <p className="mb-2 text-sm font-semibold text-[#174B35]">
                      Included Menu Items
                    </p>

                    <ul className="space-y-2">
                      {(selectedBooking.menuItems || []).map(
                        (item, index) => (
                          <li
                            key={item._id || index}
                            className="rounded-md bg-[#FAFCFA] p-2 text-sm text-gray-600"
                          >
                            <span className="font-medium text-[#174B35]">
                              {typeof item === "string"
                                ? item
                                : item.itemName ||
                                  item.name ||
                                  item.title ||
                                  `Menu Item ${index + 1}`}
                            </span>

                            {typeof item !== "string" && item.category && (
                              <span> — {item.category}</span>
                            )}

                            {typeof item !== "string" &&
                              item.description && (
                                <p className="mt-1 text-xs text-gray-500">
                                  {item.description}
                                </p>
                              )}
                          </li>
                        )
                      )}
                    </ul>

                    {(!selectedBooking.menuItems ||
                      selectedBooking.menuItems.length === 0) && (
                      <p className="text-sm text-gray-500">
                        Menu information not available.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Booking Amount */}
              <div className="rounded-lg bg-[#174B35] p-4 text-white">
                <p className="text-sm text-white/80">
                  Fixed Total Booking Amount
                </p>

                <h3 className="mt-1 text-2xl font-bold">
                  ৳{Number(selectedBooking.totalAmount || 0).toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-white/70">
                  Package pricing is fixed. Managers cannot change the price
                  or negotiate a quotation for this booking.
                </p>
              </div>

              {/* Accept and Reject Buttons */}
              {selectedBooking.status === "Pending" && (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() =>
                      updateBookingStatus(
                        selectedBooking._id,
                        "Confirmed"
                      )
                    }
                    disabled={updatingId === selectedBooking._id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#174B35] px-4 py-3 font-semibold text-white hover:bg-[#103b29] disabled:opacity-50"
                  >
                    <FiCheck />
                    {updatingId === selectedBooking._id
                      ? "Updating..."
                      : "Accept Booking"}
                  </button>

                  <button
                    onClick={() =>
                      updateBookingStatus(
                        selectedBooking._id,
                        "Rejected"
                      )
                    }
                    disabled={updatingId === selectedBooking._id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <FiX />
                    {updatingId === selectedBooking._id
                      ? "Updating..."
                      : "Reject Booking"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBookingsPage;