"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import {
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiDollarSign,
  FiEye,
  FiCheck,
  FiClock,
  FiPackage,
  FiX,
  FiArrowRight,
} from "react-icons/fi";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const ManageEventsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  // Get all manager bookings
  useEffect(() => {
    const controller = new AbortController();

    apiRequest(`${API_URL}/api/manager/events`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load events");
        }

        return result;
      })
      .then((result) => {
        setBookings(result.events || []);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Load events:", error);
          toast.error(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Move event to next status
  const updateEventStatus = async (bookingId, nextStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to update this event to "${nextStatus}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(bookingId);

      const response = await apiRequest(
        `${API_URL}/api/manager/events/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update event");
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? result.booking
            : booking
        )
      );

      if (selectedEvent?._id === bookingId) {
        setSelectedEvent(result.booking);
      }

      toast.success(result.message || "Event status updated successfully");
    } catch (error) {
      console.error("Update event status:", error);
      toast.error(error.message);
    } finally {
      setUpdatingId("");
    }
  };

  // Get next event status
  const getNextStatus = (status) => {
    if (status === "Confirmed") return "Preparation";
    if (status === "Preparation") return "In Progress";
    if (status === "In Progress") return "Completed";

    return null;
  };

  // Status button label
  const getNextButtonLabel = (status) => {
    if (status === "Confirmed") return "Start Preparation";
    if (status === "Preparation") return "Start Event";
    if (status === "In Progress") return "Mark Completed";

    return "";
  };

  // Filter events by tab
  const filteredEvents = bookings.filter((booking) => {
    if (activeTab === "All") return true;

    if (activeTab === "Upcoming") {
      return ["Confirmed", "Preparation"].includes(booking.status);
    }

    if (activeTab === "Ongoing") {
      return booking.status === "In Progress";
    }

    if (activeTab === "Completed") {
      return booking.status === "Completed";
    }

    return true;
  });

  // Summary counts
  const upcomingCount = bookings.filter((booking) =>
    ["Confirmed", "Preparation"].includes(booking.status)
  ).length;

  const ongoingCount = bookings.filter(
    (booking) => booking.status === "In Progress"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status colors
  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "In Progress") {
      return "bg-blue-100 text-blue-700";
    }

    if (status === "Preparation") {
      return "bg-orange-100 text-orange-700";
    }

    return "bg-[#E8F0EB] text-[#174B35]";
  };

  // Event progress
  const getProgress = (status) => {
    const steps = ["Confirmed", "Preparation", "In Progress", "Completed"];
    return ((steps.indexOf(status) + 1) / steps.length) * 100;
  };

  const tabs = [
    { name: "All", count: bookings.length },
    { name: "Upcoming", count: upcomingCount },
    { name: "Ongoing", count: ongoingCount },
    { name: "Completed", count: completedCount },
  ];

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">
      {/* Page Heading */}
      <div className="mb-7">
        <p className="mb-2 text-sm font-medium text-[#F07824]">
          MANAGER DASHBOARD
        </p>

        <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
          Manage Confirmed Events
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Track your confirmed catering events and update their progress.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Upcoming Events</p>
              <h2 className="mt-2 text-2xl font-bold text-[#174B35]">
                {upcomingCount}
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
              <p className="text-sm text-gray-500">Ongoing Events</p>
              <h2 className="mt-2 text-2xl font-bold text-blue-600">
                {ongoingCount}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <FiClock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed Events</p>
              <h2 className="mt-2 text-2xl font-bold text-green-700">
                {completedCount}
              </h2>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <FiCheck size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Event Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === tab.name
                ? "bg-[#174B35] text-white"
                : "border border-[#E8F0EB] bg-white text-gray-600 hover:bg-[#E8F0EB]"
            }`}
          >
            {tab.name} ({tab.count})
          </button>
        ))}
      </div>

      {/* Events List */}
      <div className="rounded-xl border border-[#E8F0EB] bg-white shadow-sm">
        <div className="border-b border-[#E8F0EB] p-5">
          <h2 className="text-lg font-bold text-[#174B35]">
            {activeTab === "All" ? "All Events" : `${activeTab} Events`}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View event information and manage catering progress.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading events...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <FiCalendar className="mx-auto mb-3 text-4xl text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No events found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Confirmed catering events will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
            {filteredEvents.map((booking) => {
              const nextStatus = getNextStatus(booking.status);

              return (
                <div
                  key={booking._id}
                  className="rounded-xl border border-[#E8F0EB] p-4 transition hover:shadow-md sm:p-5"
                >
                  {/* Customer and Status */}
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
                      {booking.status}
                    </span>
                  </div>

                  {/* Event Information */}
                  <div className="space-y-3 text-sm text-gray-600">
                    <p className="flex items-center gap-2">
                      <FiCalendar className="shrink-0 text-[#F07824]" />
                      {formatDate(booking.eventDate)}
                    </p>

                    <p className="flex items-center gap-2">
                      <FiMapPin className="shrink-0 text-[#F07824]" />
                      <span>{booking.location || "Location not provided"}</span>
                    </p>

                    <p className="flex items-center gap-2">
                      <FiUsers className="shrink-0 text-[#F07824]" />
                      {booking.guestCount || 0} Guests
                    </p>

                    <p className="flex items-center gap-2">
                      <FiPackage className="shrink-0 text-[#F07824]" />
                      {booking.packageName || "Package not provided"}
                    </p>
                  </div>

                  {/* Event Progress */}
                  <div className="my-4">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-semibold text-[#174B35]">
                        Event Progress
                      </span>

                      <span className="text-gray-500">
                        {Math.round(getProgress(booking.status))}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#174B35] transition-all"
                        style={{
                          width: `${getProgress(booking.status)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div className="mb-4 flex items-center justify-between rounded-lg bg-[#E8F0EB] p-3">
                    <span className="text-sm font-medium text-[#174B35]">
                      Total Amount
                    </span>

                    <span className="font-bold text-[#174B35]">
                      ৳{Number(booking.totalAmount || 0).toLocaleString()}
                    </span>
                  </div>

                  {/* Payment Information */}
                  <div className="mb-4 flex items-center justify-between text-sm">
                    <span className="text-gray-500">Payment Status</span>

                    <span
                      className={`font-semibold ${
                        booking.paymentStatus === "Paid"
                          ? "text-green-700"
                          : "text-orange-600"
                      }`}
                    >
                      {booking.paymentStatus || "Unpaid"}
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      onClick={() => setSelectedEvent(booking)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#174B35] px-3 py-2.5 text-sm font-semibold text-[#174B35] hover:bg-[#E8F0EB]"
                    >
                      <FiEye /> View Details
                    </button>

                    {nextStatus && (
                      <button
                        onClick={() =>
                          updateEventStatus(booking._id, nextStatus)
                        }
                        disabled={updatingId === booking._id}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#174B35] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#103b29] disabled:opacity-50"
                      >
                        {updatingId === booking._id
                          ? "Updating..."
                          : getNextButtonLabel(booking.status)}

                        <FiArrowRight />
                      </button>
                    )}
                  </div>

                  {booking.status === "Completed" && (
                    <p className="mt-3 text-center text-xs font-medium text-green-700">
                      <FiCheck className="mr-1 inline" />
                      Event successfully completed
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h2 className="text-xl font-bold text-[#174B35]">
                  Event Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Complete confirmed booking information
                </p>
              </div>

              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Status */}
              <div className="rounded-lg bg-[#E8F0EB] p-4">
                <p className="text-sm text-gray-500">Current Event Status</p>

                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    selectedEvent.status
                  )}`}
                >
                  {selectedEvent.status}
                </span>
              </div>

              {/* Customer */}
              <div>
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-gray-500">Name:</span>{" "}
                    {selectedEvent.customerName ||
                      selectedEvent.customer?.name ||
                      "Not provided"}
                  </p>

                  <p>
                    <span className="text-gray-500">Email:</span>{" "}
                    {selectedEvent.customerEmail ||
                      selectedEvent.customer?.email ||
                      "Not provided"}
                  </p>
                </div>
              </div>

              {/* Event */}
              <div className="border-t pt-4">
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Event Information
                </h3>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-gray-500">Event Type:</span>{" "}
                    {selectedEvent.eventType || "Not provided"}
                  </p>

                  <p>
                    <span className="text-gray-500">Event Date:</span>{" "}
                    {formatDate(selectedEvent.eventDate)}
                  </p>

                  <p>
                    <span className="text-gray-500">Location:</span>{" "}
                    {selectedEvent.location || "Not provided"}
                  </p>

                  <p>
                    <span className="text-gray-500">Guest Count:</span>{" "}
                    {selectedEvent.guestCount || 0}
                  </p>
                </div>

                {selectedEvent.specialRequirements && (
                  <p className="mt-3 text-sm">
                    <span className="text-gray-500">
                      Special Requirements:
                    </span>{" "}
                    {selectedEvent.specialRequirements}
                  </p>
                )}
              </div>

              {/* Package */}
              <div className="border-t pt-4">
                <h3 className="mb-3 font-bold text-[#174B35]">
                  Selected Package
                </h3>

                <div className="rounded-lg border border-[#E8F0EB] p-4">
                  <p className="font-semibold text-[#174B35]">
                    {selectedEvent.packageName || "Package not provided"}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Price per person: ৳
                    {Number(selectedEvent.pricePerPerson || 0).toLocaleString()}
                  </p>

                  <div className="mt-4">
                    <p className="mb-2 text-sm font-semibold text-[#174B35]">
                      Included Menu Items
                    </p>

                    <ul className="space-y-2">
                      {(selectedEvent.menuItems || []).map((item, index) => (
                        <li
                          key={item._id || index}
                          className="rounded-md bg-[#FAFCFA] p-2 text-sm text-gray-600"
                        >
                          <span className="font-medium text-[#174B35]">
                            {item.itemName}
                          </span>

                          {item.category && ` — ${item.category}`}

                          {item.description && (
                            <p className="mt-1 text-xs text-gray-500">
                              {item.description}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>

                    {(!selectedEvent.menuItems ||
                      selectedEvent.menuItems.length === 0) && (
                      <p className="text-sm text-gray-500">
                        Menu information not available.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Amount and Payment */}
              <div className="rounded-lg bg-[#174B35] p-4 text-white">
                <p className="text-sm text-white/80">
                  Total Booking Amount
                </p>

                <h3 className="mt-1 text-2xl font-bold">
                  ৳{Number(selectedEvent.totalAmount || 0).toLocaleString()}
                </h3>

                <p className="mt-3 text-sm text-white/80">
                  Payment Status: {selectedEvent.paymentStatus || "Unpaid"}
                </p>

                <p className="mt-2 text-xs text-white/70">
                  Payment status is updated only after successful backend
                  payment verification.
                </p>
              </div>

              {/* Update Status */}
              {getNextStatus(selectedEvent.status) && (
                <button
                  onClick={() =>
                    updateEventStatus(
                      selectedEvent._id,
                      getNextStatus(selectedEvent.status)
                    )
                  }
                  disabled={updatingId === selectedEvent._id}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#174B35] px-4 py-3 font-semibold text-white hover:bg-[#103b29] disabled:opacity-50"
                >
                  {updatingId === selectedEvent._id
                    ? "Updating..."
                    : getNextButtonLabel(selectedEvent.status)}

                  <FiArrowRight />
                </button>
              )}

              {selectedEvent.status === "Completed" && (
                <div className="rounded-lg bg-green-50 p-3 text-center text-sm font-semibold text-green-700">
                  Event completed successfully. Customer can now proceed with
                  payment.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEventsPage;
