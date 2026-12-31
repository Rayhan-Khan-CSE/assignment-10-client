"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import {
  FiDollarSign,
  FiTrendingUp,
  FiClock,
  FiCheckCircle,
  FiEye,
  FiCalendar,
  FiUser,
  FiCreditCard,
  FiPackage,
  FiX,
  FiRefreshCw,
} from "react-icons/fi";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [stats, setStats] = useState({
    totalReceived: 0,
    pendingAmount: 0,
    successfulPayments: 0,
    pendingCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);

  // Load payment information from backend
  useEffect(() => {
    const controller = new AbortController();

    const loadPayments = async () => {
      try {
        setLoading(true);

        const response = await apiRequest(
          `${API_URL}/api/manager/payments`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load payment information"
          );
        }

        setPayments(data.payments || []);
        setPendingBookings(data.pendingBookings || []);
        setStats(
          data.stats || {
            totalReceived: 0,
            pendingAmount: 0,
            successfulPayments: 0,
            pendingCount: 0,
          }
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Payment loading error:", error);
          toast.error(error.message || "Something went wrong");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadPayments();

    return () => controller.abort();
  }, []);

  // Format currency
  const formatCurrency = (amount) => {
    return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get transaction status style
  const getStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "success":
      case "paid":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "failed":
      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#174B35]"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Page Heading */}
        <div>
          <p className="mb-2 text-sm font-semibold text-[#F07824]">
            FINANCIAL MANAGEMENT
          </p>

          <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
            Payment & Revenue Overview
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Monitor your catering payments, revenue and pending transactions.
          </p>
        </div>

        {/* Revenue Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* Total Received */}
          <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total Received Revenue
                </p>

                <h2 className="mt-3 text-2xl font-bold text-[#174B35]">
                  {formatCurrency(stats.totalReceived)}
                </h2>
              </div>

              <div className="rounded-xl bg-[#E8F0EB] p-3 text-[#174B35]">
                <FiTrendingUp size={24} />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Successfully verified payments
            </p>
          </div>

          {/* Pending Amount */}
          <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Pending Payments
                </p>

                <h2 className="mt-3 text-2xl font-bold text-[#F07824]">
                  {formatCurrency(stats.pendingAmount)}
                </h2>
              </div>

              <div className="rounded-xl bg-orange-50 p-3 text-[#F07824]">
                <FiClock size={24} />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Awaiting customer payment
            </p>
          </div>

          {/* Successful Transactions */}
          <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Successful Transactions
                </p>

                <h2 className="mt-3 text-2xl font-bold text-[#174B35]">
                  {stats.successfulPayments}
                </h2>
              </div>

              <div className="rounded-xl bg-[#E8F0EB] p-3 text-[#174B35]">
                <FiCheckCircle size={24} />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Completed payment transactions
            </p>
          </div>

          {/* Awaiting Bookings */}
          <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Awaiting Customer Payment
                </p>

                <h2 className="mt-3 text-2xl font-bold text-[#F07824]">
                  {stats.pendingCount}
                </h2>
              </div>

              <div className="rounded-xl bg-orange-50 p-3 text-[#F07824]">
                <FiCreditCard size={24} />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Completed events not yet paid
            </p>
          </div>
        </div>

        {/* Completed Bookings Awaiting Payment */}
        <section className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm">
          <div className="border-b border-[#E8F0EB] p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#174B35]">
                  Completed Events Awaiting Payment
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Customers can pay the full amount after event completion.
                </p>
              </div>

              <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#F07824]">
                {pendingBookings.length} Pending
              </span>
            </div>
          </div>

          {pendingBookings.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <FiCheckCircle className="mx-auto mb-3 text-4xl text-[#174B35]" />

              <h3 className="font-semibold text-[#174B35]">
                No pending payments
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                All completed events have been paid.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-175 text-left text-sm">
                <thead className="bg-[#E8F0EB] text-[#174B35]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Customer</th>
                    <th className="px-5 py-4 font-semibold">Package</th>
                    <th className="px-5 py-4 font-semibold">Event Date</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Payment Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {pendingBookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {booking.customerName ||
                            booking.customer?.name ||
                            "Customer"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {booking.customerEmail ||
                            booking.customer?.email ||
                            "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {booking.packageName || "Catering Package"}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(booking.eventDate)}
                      </td>

                      <td className="px-5 py-4 font-bold text-[#174B35]">
                        {formatCurrency(booking.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                          Awaiting Payment
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Transaction History */}
        <section className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm">
          <div className="border-b border-[#E8F0EB] p-5">
            <h2 className="text-lg font-bold text-[#174B35]">
              Transaction History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View payment records from your catering bookings.
            </p>
          </div>

          {payments.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <FiCreditCard className="mx-auto mb-3 text-4xl text-gray-300" />

              <h3 className="font-semibold text-gray-700">
                No transactions found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Customer payment records will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-200 text-left text-sm">
                <thead className="bg-[#E8F0EB] text-[#174B35]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Transaction ID
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Customer
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Amount
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Payment Method
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Date
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 text-center font-semibold">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4 font-medium text-gray-700">
                        {payment.transactionId ||
                          payment._id?.slice(-8) ||
                          "N/A"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {payment.customerName || "Customer"}
                      </td>

                      <td className="px-5 py-4 font-bold text-[#174B35]">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {payment.paymentMethod || payment.method || "N/A"}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(payment.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            payment.status
                          )}`}
                        >
                          {payment.status || "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg bg-[#E8F0EB] p-2 text-[#174B35] transition hover:bg-[#174B35] hover:text-white"
                          title="View transaction details"
                        >
                          <FiEye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Transaction Details Modal */}
        {selectedPayment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedPayment(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div>
                  <h2 className="text-xl font-bold text-[#174B35]">
                    Transaction Details
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Payment information
                  </p>
                </div>

                <button
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                >
                  <FiX size={20} />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div className="rounded-xl bg-[#E8F0EB] p-4 text-center">
                  <p className="text-sm text-gray-600">
                    Transaction Amount
                  </p>

                  <h3 className="mt-2 text-3xl font-bold text-[#174B35]">
                    {formatCurrency(selectedPayment.amount)}
                  </h3>

                  <span
                    className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      selectedPayment.status
                    )}`}
                  >
                    {selectedPayment.status || "Unknown"}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <FiUser className="text-[#F07824]" />

                    <div>
                      <p className="text-gray-500">Customer Name</p>
                      <p className="font-semibold text-gray-800">
                        {selectedPayment.customerName || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FiPackage className="text-[#F07824]" />

                    <div>
                      <p className="text-gray-500">Package Name</p>
                      <p className="font-semibold text-gray-800">
                        {selectedPayment.packageName || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FiCreditCard className="text-[#F07824]" />

                    <div>
                      <p className="text-gray-500">Payment Method</p>
                      <p className="font-semibold text-gray-800">
                        {selectedPayment.paymentMethod ||
                          selectedPayment.method ||
                          "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FiCalendar className="text-[#F07824]" />

                    <div>
                      <p className="text-gray-500">Transaction Date</p>
                      <p className="font-semibold text-gray-800">
                        {formatDate(selectedPayment.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 p-3">
                  <p className="text-xs text-gray-500">
                    Transaction ID
                  </p>

                  <p className="mt-1 break-all font-semibold text-gray-800">
                    {selectedPayment.transactionId ||
                      selectedPayment._id ||
                      "N/A"}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
                  Payment status is managed by the backend after payment
                  verification. Managers cannot manually change it.
                </div>
              </div>

              <div className="border-t border-gray-100 p-5">
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="w-full rounded-xl bg-[#174B35] px-5 py-3 font-semibold text-white transition hover:bg-[#103b29]"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
