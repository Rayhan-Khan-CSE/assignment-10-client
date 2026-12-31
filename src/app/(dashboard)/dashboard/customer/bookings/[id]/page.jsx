"use client";

import { apiRequest } from "@/lib/api";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

import {
    FiArrowLeft,
    FiCalendar,
    FiUsers,
    FiMapPin,
    FiPackage,
    FiDollarSign,
    FiCheckCircle,
    FiClock,
    FiAlertCircle,
    FiXCircle,
    FiRefreshCw,
    FiList,
    FiCreditCard,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const progressStatuses = [
    "Confirmed",
    "Preparation",
    "In Progress",
    "Completed",
];

export default function BookingDetailsPage() {
    const params = useParams();
    const bookingId = params.id;

    const { data: session, isPending } = authClient.useSession();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelling, setCancelling] = useState(false);
    const [paying, setPaying] = useState(false);
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState("");
    const [reviewed, setReviewed] = useState(false);

    // Fetch booking details
    const fetchBooking = useCallback(async (signal) => {
        try {
            setError("");

            const response = await apiRequest(
                `${API_URL}/api/customer/bookings/${bookingId}`,
                {
                    credentials: "include",
                    signal,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load booking");
            }

            setBooking(data.booking);
        } catch (error) {
            if (error.name !== "AbortError") {
                setError(error.message);
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [bookingId]);

    // Load booking when customer session is ready
    useEffect(() => {
        if (isPending || !session?.user?.id || !bookingId) return;

        const controller = new AbortController();

        const timer = setTimeout(() => {
            fetchBooking(controller.signal);
        }, 0);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [isPending, session?.user?.id, bookingId, fetchBooking]);

    // Cancel pending booking
    const handleCancelBooking = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking request?"
        );

        if (!confirmed) return;

        try {
            setCancelling(true);

            const response = await apiRequest(
                `${API_URL}/api/customer/bookings/${bookingId}/cancel`,
                {
                    method: "PATCH",
                    credentials: "include",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to cancel booking");
            }

            alert("Booking cancelled successfully!");

            await fetchBooking();
        } catch (error) {
            alert(error.message || "Something went wrong");
        } finally {
            setCancelling(false);
        }
    };

    const handlePayment = async () => {
        try {
            setPaying(true);
            const result = await apiFetch(`/api/payment/initiate/${bookingId}`, { method: "POST" });
            window.location.assign(result.paymentUrl);
        } catch (error) {
            alert(error.message || "Could not start payment");
            setPaying(false);
        }
    };

    const submitReview = async (event) => {
        event.preventDefault();
        try {
            await apiFetch("/api/reviews", { method: "POST", body: JSON.stringify({ bookingId, rating: Number(rating), comment: reviewText }) });
            setReviewed(true);
            alert("Thank you for your review!");
        } catch (error) { alert(error.message || "Could not submit review"); }
    };

    // Format price
    const formatPrice = (amount) => {
        return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not available";

        const formattedDate = new Date(date);

        if (Number.isNaN(formattedDate.getTime())) {
            return "Not available";
        }

        return formattedDate.toLocaleDateString("en-BD", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // Get package information
    const packageInfo = booking?.package || {};

    const packageName =
        booking?.packageName ||
        packageInfo.packageName ||
        packageInfo.name ||
        "Catering Package";

    // Support common field names for included menu items
    const menuItems =
        booking?.menuItems ||
        packageInfo.menuItems ||
        booking?.includedItems ||
        packageInfo.includedItems ||
        [];

    const pricePerPerson = Number(
        booking?.pricePerPerson ??
        packageInfo.pricePerPerson ??
        0
    );

    const guestCount = Number(
        booking?.guestCount ??
        booking?.numberOfGuests ??
        0
    );

    // Display the amount saved by the backend.
    // Never calculate or submit the final amount from the frontend.
    const totalAmount = Number(booking?.totalAmount || 0);

    const progress = progressStatuses.indexOf(booking?.status);

    const isPaid =
        booking?.paymentStatus === "Paid" ||
        booking?.paymentStatus === "Success";

    const canPay =
        booking?.status === "Completed" && !isPaid;

    // Loading screen
    if (isPending || (session?.user && loading)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
            </div>
        );
    }

    // Login required
    if (!session?.user) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
                <FiAlertCircle className="text-4xl text-[#F07824]" />

                <h2 className="mt-4 text-xl font-bold text-[#174B35]">
                    Login Required
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Please login to view your booking details.
                </p>

                <Link
                    href="/signin"
                    className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#123b2b]"
                >
                    Login
                </Link>
            </div>
        );
    }

    // Error state
    if (error || !booking) {
        return (
            <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center p-6 text-center">
                <FiAlertCircle className="text-5xl text-red-500" />

                <h2 className="mt-4 text-xl font-bold text-gray-800">
                    {error || "Booking not found"}
                </h2>

                <Link
                    href="/dashboard/customer/bookings"
                    className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#123b2b]"
                >
                    <FiArrowLeft />
                    Back to Bookings
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">

            {/* Back button */}
            <Link
                href="/dashboard/customer/bookings"
                className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#174B35] transition hover:text-[#F07824]"
            >
                <FiArrowLeft />
                Back to My Bookings
            </Link>

            {/* Page heading */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-bold tracking-wide text-[#F07824]">
                        CUSTOMER DASHBOARD
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-[#174B35] sm:text-3xl">
                        Booking Details
                    </h1>

                    <p className="mt-2 break-all text-sm text-gray-500">
                        Booking ID: {booking._id}
                    </p>
                </div>

                <span className="w-fit rounded-full bg-[#E8F0EB] px-4 py-2 text-sm font-bold text-[#174B35]">
                    {booking.status || "Pending"}
                </span>
            </div>

            {/* Package information */}
            <section className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#E8F0EB] p-3 text-xl text-[#174B35]">
                        <FiPackage />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-[#174B35] sm:text-xl">
                            Catering Package
                        </h2>

                        <p className="text-sm text-gray-500">
                            Package information and selected menu
                        </p>
                    </div>
                </div>

                <div className="mt-6 rounded-xl bg-[#FAFCFA] p-4">
                    <h3 className="text-lg font-bold text-[#174B35]">
                        {packageName}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                        {booking.packageDescription ||
                            packageInfo.description ||
                            "Your selected catering package."}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <p className="text-sm text-gray-500">
                                Price Per Person
                            </p>

                            <p className="mt-1 text-lg font-bold text-[#174B35]">
                                {formatPrice(pricePerPerson)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">
                                Number of Guests
                            </p>

                            <p className="mt-1 text-lg font-bold text-[#174B35]">
                                {guestCount} Guests
                            </p>
                        </div>
                    </div>
                </div>

                {/* Included menu items */}
                <div className="mt-6">
                    <div className="flex items-center gap-2">
                        <FiList className="text-xl text-[#F07824]" />

                        <h3 className="font-bold text-[#174B35]">
                            Included Menu Items
                        </h3>
                    </div>

                    {Array.isArray(menuItems) && menuItems.length > 0 ? (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {menuItems.map((item, index) => {
                                const itemName =
                                    typeof item === "string"
                                        ? item
                                        : item.name ||
                                          item.itemName ||
                                          item.title ||
                                          `Menu Item ${index + 1}`;

                                return (
                                    <div
                                        key={item._id || item.id || index}
                                        className="flex items-center gap-3 rounded-xl border border-[#E8F0EB] bg-[#FAFCFA] p-3"
                                    >
                                        <FiCheckCircle className="shrink-0 text-lg text-[#174B35]" />

                                        <span className="text-sm font-medium text-gray-700">
                                            {itemName}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="mt-3 rounded-xl bg-[#FAFCFA] p-4 text-sm text-gray-500">
                            No menu item information available.
                        </p>
                    )}
                </div>
            </section>

            {/* Event information */}
            <section className="mt-6 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#E8F0EB] p-3 text-xl text-[#174B35]">
                        <FiCalendar />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-[#174B35] sm:text-xl">
                            Event Information
                        </h2>

                        <p className="text-sm text-gray-500">
                            Your event schedule and requirements
                        </p>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">

                    <div className="flex items-start gap-3">
                        <FiCalendar className="mt-1 text-xl text-[#F07824]" />

                        <div>
                            <p className="text-sm text-gray-500">
                                Event Date
                            </p>

                            <p className="mt-1 font-semibold text-gray-700">
                                {formatDate(booking.eventDate)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <FiMapPin className="mt-1 text-xl text-[#F07824]" />

                        <div>
                            <p className="text-sm text-gray-500">
                                Event Location
                            </p>

                            <p className="mt-1 wrap-break-words font-semibold text-gray-700">
                                {booking.eventLocation ||
                                    booking.location ||
                                    "Not available"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <FiUsers className="mt-1 text-xl text-[#F07824]" />

                        <div>
                            <p className="text-sm text-gray-500">
                                Number of Guests
                            </p>

                            <p className="mt-1 font-semibold text-gray-700">
                                {guestCount} Guests
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <FiClock className="mt-1 text-xl text-[#F07824]" />

                        <div>
                            <p className="text-sm text-gray-500">
                                Booking Created
                            </p>

                            <p className="mt-1 font-semibold text-gray-700">
                                {formatDate(booking.createdAt)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Special instructions */}
                <div className="mt-7 rounded-xl bg-[#FAFCFA] p-4">
                    <h3 className="font-bold text-[#174B35]">
                        Special Instructions
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {booking.specialRequirements ||
                            booking.specialInstructions ||
                            "No special instructions provided."}
                    </p>
                </div>
            </section>

            {/* Booking amount */}
            <section className="mt-6 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#E8F0EB] p-3 text-xl text-[#174B35]">
                        <FiDollarSign />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-[#174B35] sm:text-xl">
                            Booking Summary
                        </h2>

                        <p className="text-sm text-gray-500">
                            Your final booking amount
                        </p>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    <div className="flex justify-between gap-3 text-sm">
                        <span className="text-gray-500">
                            Package Price Per Person
                        </span>

                        <span className="font-semibold text-gray-700">
                            {formatPrice(pricePerPerson)}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                        <span className="text-gray-500">
                            Number of Guests
                        </span>

                        <span className="font-semibold text-gray-700">
                            {guestCount}
                        </span>
                    </div>

                    <div className="border-t border-dashed border-gray-200 pt-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <span className="font-bold text-[#174B35]">
                                Total Booking Amount
                            </span>

                            <span className="text-2xl font-bold text-[#174B35]">
                                {formatPrice(totalAmount)}
                            </span>
                        </div>

                        <p className="mt-2 text-xs text-gray-500">
                            The final amount is calculated and stored by the
                            server using the package price and guest count.
                        </p>
                    </div>
                </div>
            </section>

            {/* Booking progress */}
            {progressStatuses.includes(booking.status) && (
                <section className="mt-6 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-bold text-[#174B35] sm:text-xl">
                        Event Progress
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Track your catering service progress.
                    </p>

                    <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
                        {progressStatuses.map((step, index) => {
                            const completed = progress >= index;

                            return (
                                <div key={step} className="text-center">
                                    <div
                                        className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                                            completed
                                                ? "bg-[#174B35] text-white"
                                                : "bg-gray-100 text-gray-400"
                                        }`}
                                    >
                                        {completed ? (
                                            <FiCheckCircle className="text-xl" />
                                        ) : (
                                            index + 1
                                        )}
                                    </div>

                                    <p
                                        className={`mt-2 text-xs font-semibold sm:text-sm ${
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
                </section>
            )}

            {/* Pending booking cancellation */}
            {booking.status === "Pending" && (
                <section className="mt-6 rounded-2xl border border-orange-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="flex items-start gap-3">
                        <FiAlertCircle className="mt-1 shrink-0 text-xl text-[#F07824]" />

                        <div>
                            <h2 className="font-bold text-[#174B35]">
                                Booking Request Pending
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Your booking request is waiting for the
                                Catering Managers approval. You can cancel
                                this request while it is pending.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleCancelBooking}
                        disabled={cancelling}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {cancelling ? (
                            <>
                                <FiRefreshCw className="animate-spin" />
                                Cancelling...
                            </>
                        ) : (
                            <>
                                <FiXCircle />
                                Cancel Booking
                            </>
                        )}
                    </button>
                </section>
            )}

            {/* Payment information */}
            <section className="mt-6 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#E8F0EB] p-3 text-xl text-[#174B35]">
                        <FiCreditCard />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-[#174B35] sm:text-xl">
                            Payment Information
                        </h2>

                        <p className="text-sm text-gray-500">
                            Booking payment details
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-gray-500">
                            Payment Status
                        </p>

                        <span
                            className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-bold ${
                                isPaid
                                    ? "bg-green-100 text-green-700"
                                    : "bg-orange-100 text-orange-700"
                            }`}
                        >
                            {booking.paymentStatus || "Unpaid"}
                        </span>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Amount Due
                        </p>

                        <p className="mt-1 text-2xl font-bold text-[#174B35]">
                            {formatPrice(isPaid ? 0 : totalAmount)}
                        </p>
                    </div>
                </div>

                {isPaid && (
                    <div className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                        <div className="flex items-center gap-2 font-semibold">
                            <FiCheckCircle />
                            Payment Completed
                        </div>

                        <p className="mt-1">
                            Your payment has been successfully recorded.
                        </p>
                    </div>
                )}

                {canPay && (
                    <div className="mt-5 rounded-xl bg-orange-50 p-4">
                        <h3 className="font-bold text-[#174B35]">
                            Your event has been completed!
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                            You can now complete the full payment for your
                            catering service.
                        </p>

                        <p className="mt-3 text-sm font-bold text-[#174B35]">
                            Amount to Pay: {formatPrice(totalAmount)}
                        </p>

                        <button onClick={handlePayment} disabled={paying} className="btn mt-4 w-full bg-[#174B35] text-white sm:w-auto">
                            {paying ? "Redirecting to payment..." : "Pay Full Amount with SSLCommerz"}
                        </button>
                    </div>
                )}

                {booking.status !== "Completed" && !isPaid && (
                    <div className="mt-5 rounded-xl bg-[#FAFCFA] p-4 text-sm text-gray-600">
                        <FiClock className="mr-2 inline text-[#F07824]" />

                        Full payment will be available only after the
                        Catering Manager marks your event as Completed.
                    </div>
                )}
            </section>

            {booking.status === "Completed" && isPaid && !reviewed && (
                <form onSubmit={submitReview} className="mt-6 space-y-3 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-bold text-[#174B35]">Review Your Catering Service</h2>
                    <label className="block text-sm font-medium">Rating
                        <select className="select select-bordered mt-1 block w-full max-w-xs" value={rating} onChange={e => setRating(e.target.value)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select>
                    </label>
                    <textarea className="textarea textarea-bordered w-full" placeholder="Share your experience (optional)" value={reviewText} onChange={e=>setReviewText(e.target.value)} />
                    <button className="btn bg-[#174B35] text-white">Submit Review</button>
                </form>
            )}
            {reviewed && <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-700">Your review has been submitted.</p>}

            {/* Back button */}
            <div className="mt-7">
                <Link
                    href="/dashboard/customer/bookings"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123b2b]"
                >
                    <FiArrowLeft />
                    Back to My Bookings
                </Link>
            </div>
        </div>
    );
}
