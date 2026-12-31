"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

import {
    FiCalendar,
    FiUsers,
    FiDollarSign,
    FiPackage,
    FiRefreshCw,
    FiEye,
    FiXCircle,
    FiClock,
    FiCheckCircle,
    FiCreditCard,
    FiAlertCircle,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CustomerBookingsPage() {
    const { data: session, isPending } = authClient.useSession();

    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("bookings");
    const [cancellingId, setCancellingId] = useState("");

    // =====================================
    // FETCH BOOKINGS AND PAYMENT HISTORY
    // =====================================

    const fetchData = async (signal) => {
        try {
            setError("");

            const [bookingResponse, paymentResponse] = await Promise.all([
                apiRequest(`${API_URL}/api/customer/bookings`, {
                    credentials: "include",
                    signal,
                }),

                apiRequest(`${API_URL}/api/customer/payments`, {
                    credentials: "include",
                    signal,
                }),
            ]);

            const bookingData = await bookingResponse.json();
            const paymentData = await paymentResponse.json();

            if (!bookingResponse.ok) {
                throw new Error(
                    bookingData.message || "Failed to load bookings"
                );
            }

            if (!paymentResponse.ok) {
                throw new Error(
                    paymentData.message || "Failed to load payment history"
                );
            }

            setBookings(bookingData.bookings || []);
            setPayments(paymentData.payments || []);

        } catch (error) {
            if (error.name !== "AbortError") {
                setError(error.message || "Something went wrong");
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    };

    // =====================================
    // LOAD DATA AFTER LOGIN
    // =====================================

    useEffect(() => {
        if (isPending || !session?.user?.id) return;

        const controller = new AbortController();

        const timer = setTimeout(() => {
            fetchData(controller.signal);
        }, 0);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [isPending, session?.user?.id]);

    // =====================================
    // REFRESH DATA
    // =====================================

    const handleRefresh = () => {
        setLoading(true);
        setError("");
        fetchData();
    };

    // =====================================
    // CANCEL PENDING BOOKING
    // =====================================

    const handleCancelBooking = async (bookingId) => {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmCancel) return;

        try {
            setCancellingId(bookingId);

            const response = await apiRequest(
                `${API_URL}/api/customer/bookings/${bookingId}/cancel`,
                {
                    method: "PATCH",
                    credentials: "include",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to cancel booking"
                );
            }

            alert("Booking cancelled successfully.");

            await fetchData();

        } catch (error) {
            alert(error.message || "Something went wrong");
        } finally {
            setCancellingId("");
        }
    };

    // =====================================
    // HELPER FUNCTIONS
    // =====================================

    const formatPrice = (amount) => {
        return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
    };

    const formatDate = (date) => {
        if (!date) return "Date not available";

        return new Date(date).toLocaleDateString("en-BD", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getPaymentStatus = (booking) => {
        return booking.paymentStatus || "Unpaid";
    };

    const getStatusClass = (status) => {
        const styles = {
            Pending: "bg-yellow-100 text-yellow-700",
            Confirmed: "bg-blue-100 text-blue-700",
            Preparation: "bg-purple-100 text-purple-700",
            "In Progress": "bg-orange-100 text-orange-700",
            Completed: "bg-green-100 text-green-700",
            Cancelled: "bg-gray-100 text-gray-600",
            Rejected: "bg-red-100 text-red-700",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    const getPaymentClass = (status) => {
        if (status === "Paid" || status === "Success") {
            return "bg-green-100 text-green-700";
        }

        if (status === "Failed") {
            return "bg-red-100 text-red-700";
        }

        return "bg-yellow-100 text-yellow-700";
    };

    // =====================================
    // BOOKING PROGRESS
    // =====================================

    const progressStatuses = [
        "Confirmed",
        "Preparation",
        "In Progress",
        "Completed",
    ];

    const getProgress = (status) => {
        return progressStatuses.indexOf(status);
    };

    // =====================================
    // LOADING SCREEN
    // =====================================

    if (isPending || (session?.user && loading)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <span className="loading loading-spinner loading-lg text-[#174B35]"></span>

                    <p className="mt-3 text-sm text-gray-500">
                        Loading your bookings...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================
    // LOGIN REQUIRED
    // =====================================

    if (!session?.user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center px-4">
                <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
                    <FiPackage className="mx-auto text-5xl text-[#174B35]" />

                    <h2 className="mt-4 text-xl font-bold text-gray-800">
                        Login Required
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Please login to view your bookings.
                    </p>

                    <Link
                        href="/signin"
                        className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#103B29]"
                    >
                        Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">

            {/* PAGE HEADER */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="mb-1 text-sm font-semibold text-[#F07824]">
                        CUSTOMER DASHBOARD
                    </p>

                    <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
                        My Bookings
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your catering bookings and track event progress.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="btn w-full border border-[#174B35] bg-white text-[#174B35] hover:bg-[#E8F0EB] sm:w-auto"
                >
                    <FiRefreshCw />
                    Refresh
                </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="flex items-center gap-2 text-red-700">
                        <FiAlertCircle />
                        <p className="text-sm">{error}</p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        className="mt-2 text-sm font-semibold text-red-700 underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Total Bookings
                        </p>
                        <FiPackage className="text-2xl text-[#174B35]" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-[#174B35]">
                        {bookings.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Pending Requests
                        </p>
                        <FiClock className="text-2xl text-[#F07824]" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-[#174B35]">
                        {bookings.filter((item) => item.status === "Pending").length}
                    </h2>
                </div>

                <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Completed Events
                        </p>
                        <FiCheckCircle className="text-2xl text-green-600" />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-[#174B35]">
                        {bookings.filter((item) => item.status === "Completed").length}
                    </h2>
                </div>
            </div>

            {/* TABS */}
            <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-3">

                <button
                    onClick={() => setActiveTab("bookings")}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                        activeTab === "bookings"
                            ? "bg-[#174B35] text-white"
                            : "bg-[#E8F0EB] text-[#174B35]"
                    }`}
                >
                    My Bookings ({bookings.length})
                </button>

                <button
                    onClick={() => setActiveTab("payments")}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                        activeTab === "payments"
                            ? "bg-[#174B35] text-white"
                            : "bg-[#E8F0EB] text-[#174B35]"
                    }`}
                >
                    Payment History ({payments.length})
                </button>
            </div>

            {/* =====================================
                BOOKINGS TAB
            ===================================== */}

            {activeTab === "bookings" && (
                <div className="space-y-5">

                    {bookings.length > 0 ? (
                        bookings.map((booking) => {
                            const bookingId = booking._id;
                            const status = booking.status || "Pending";
                            const progress = getProgress(status);

                            const packageName =
                                booking.packageName ||
                                booking.package?.packageName ||
                                "Catering Package";

                            const guestCount =
                                booking.guestCount ||
                                booking.numberOfGuests ||
                                0;

                            const totalAmount =
                                booking.totalAmount || 0;

                            const paymentStatus =
                                getPaymentStatus(booking);

                            return (
                                <div
                                    key={bookingId}
                                    className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm"
                                >
                                    <div className="p-5 sm:p-6">

                                        {/* Booking title and status */}
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-gray-400">
                                                    BOOKING ID
                                                </p>

                                                <p className="mt-1 break-all text-sm font-semibold text-gray-600">
                                                    #{bookingId}
                                                </p>

                                                <h2 className="mt-2 text-xl font-bold text-[#174B35]">
                                                    {packageName}
                                                </h2>
                                            </div>

                                            <span
                                                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(status)}`}
                                            >
                                                {status}
                                            </span>
                                        </div>

                                        {/* Booking information */}
                                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                            <div className="flex items-center gap-3">
                                                <FiCalendar className="text-xl text-[#F07824]" />
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Event Date
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        {formatDate(booking.eventDate)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <FiUsers className="text-xl text-[#F07824]" />
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Guests
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        {guestCount} Guests
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <FiDollarSign className="text-xl text-[#F07824]" />
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Total Amount
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        {formatPrice(totalAmount)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <FiCreditCard className="text-xl text-[#F07824]" />
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Payment Status
                                                    </p>

                                                    <span
                                                        className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-semibold ${getPaymentClass(paymentStatus)}`}
                                                    >
                                                        {paymentStatus}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Booking Progress */}
                                        {[
                                            "Confirmed",
                                            "Preparation",
                                            "In Progress",
                                            "Completed",
                                        ].includes(status) && (
                                            <div className="mt-6 rounded-xl bg-[#FAFCFA] p-4">
                                                <h3 className="mb-4 text-sm font-bold text-[#174B35]">
                                                    Event Progress
                                                </h3>

                                                <div className="grid grid-cols-4 gap-2">
                                                    {progressStatuses.map((step, index) => {
                                                        const completed =
                                                            progress >= index;

                                                        return (
                                                            <div
                                                                key={step}
                                                                className="text-center"
                                                            >
                                                                <div
                                                                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                                                                        completed
                                                                            ? "bg-[#174B35] text-white"
                                                                            : "bg-gray-200 text-gray-500"
                                                                    }`}
                                                                >
                                                                    {completed ? (
                                                                        <FiCheckCircle />
                                                                    ) : (
                                                                        index + 1
                                                                    )}
                                                                </div>

                                                                <p
                                                                    className={`mt-2 text-[10px] font-medium sm:text-xs ${
                                                                        completed
                                                                            ? "text-[#174B35]"
                                                                            : "text-gray-400"
                                                                    }`}
                                                                >
                                                                    {step}
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                            <Link
                                                href={`/dashboard/customer/bookings/${bookingId}`}
                                                className="btn border border-[#174B35] bg-white text-[#174B35] hover:bg-[#E8F0EB]"
                                            >
                                                <FiEye />
                                                View Details
                                            </Link>

                                            {status === "Pending" && (
                                                <button
                                                    onClick={() =>
                                                        handleCancelBooking(bookingId)
                                                    }
                                                    disabled={cancellingId === bookingId}
                                                    className="btn border-none bg-red-50 text-red-600 hover:bg-red-100"
                                                >
                                                    <FiXCircle />
                                                    {cancellingId === bookingId
                                                        ? "Cancelling..."
                                                        : "Cancel Booking"}
                                                </button>
                                            )}

                                            {status === "Completed" &&
                                                paymentStatus !== "Paid" &&
                                                paymentStatus !== "Success" && (
                                                    <span className="text-sm font-medium text-[#F07824]">
                                                        Payment is pending
                                                    </span>
                                                )}

                                            {status === "Completed" &&
                                                (paymentStatus === "Paid" ||
                                                    paymentStatus === "Success") && (
                                                    <span className="flex items-center gap-2 text-sm font-semibold text-green-600">
                                                        <FiCheckCircle />
                                                        Payment Completed
                                                    </span>
                                                )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="rounded-2xl border border-dashed border-[#174B35]/30 bg-white px-5 py-14 text-center">
                            <FiPackage className="mx-auto text-5xl text-[#174B35]" />

                            <h3 className="mt-4 text-xl font-bold text-gray-800">
                                No Bookings Yet
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Explore our catering packages and book your next event.
                            </p>

                            <Link
                                href="/dashboard/customer/packages"
                                className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#103B29]"
                            >
                                Explore Packages
                            </Link>
                        </div>
                    )}
                </div>
            )}

            {/* =====================================
                PAYMENT HISTORY TAB
            ===================================== */}

            {activeTab === "payments" && (
                <div className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm">

                    <div className="border-b border-gray-100 p-5">
                        <h2 className="text-lg font-bold text-[#174B35]">
                            Payment History
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            View your previous catering payments.
                        </p>
                    </div>

                    {payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-163 text-left text-sm">

                                <thead className="bg-[#E8F0EB] text-[#174B35]">
                                    <tr>
                                        <th className="px-5 py-4">Payment ID</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Amount</th>
                                        <th className="px-5 py-4">Method</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {payments.map((payment) => (
                                        <tr
                                            key={payment._id}
                                            className="border-b border-gray-100 last:border-none"
                                        >
                                            <td className="px-5 py-4 font-medium text-gray-700">
                                                #{payment._id}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {formatDate(
                                                    payment.createdAt ||
                                                    payment.paymentDate
                                                )}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-[#174B35]">
                                                {formatPrice(payment.amount)}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {payment.paymentMethod ||
                                                    payment.method ||
                                                    "Online"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getPaymentClass(payment.status)}`}
                                                >
                                                    {payment.status || "Pending"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-5 py-14 text-center">
                            <FiCreditCard className="mx-auto text-5xl text-[#174B35]" />

                            <h3 className="mt-4 text-lg font-bold text-gray-800">
                                No Payment History
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Your payment records will appear here.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
