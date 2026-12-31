
"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminBookingsPage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);

      const q = new URLSearchParams();

      if (search) q.set("search", search);
      if (status) q.set("status", status);
      if (payment) q.set("paymentStatus", payment);

      const d = await apiFetch(`/api/admin/all-bookings?${q}`);

      setRows(d.bookings || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, payment]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">All Bookings</h1>
        <p className="text-sm text-slate-500">
          Monitor platform bookings and payment status.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-3">
        <input
          className="input input-bordered"
          placeholder="Search customer / package / location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select select-bordered"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All booking statuses</option>
          {[
            "Pending",
            "Confirmed",
            "Preparation",
            "In Progress",
            "Completed",
            "Rejected",
            "Cancelled",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>

        <select
          className="select select-bordered"
          value={payment}
          onChange={(e) => setPayment(e.target.value)}
        >
          <option value="">All payment statuses</option>
          {["Unpaid", "Pending", "Paid", "Failed", "Refunded"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>

      {error && (
        <p className="bg-red-50 p-3 text-red-700">{error}</p>
      )}

      {loading ? (
        <p>Loading bookings...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Package</th>
                <th>Event Date</th>
                <th>Guests</th>
                <th>Total (BDT)</th>
                <th>Booking</th>
                <th>Payment</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((x) => (
                <tr key={x._id}>
                  <td>{x.customerName || x.customerId}</td>
                  <td>{x.packageName}</td>
                  <td>
                    {x.eventDate
                      ? new Date(x.eventDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>{x.guestCount}</td>
                  <td>{Number(x.totalAmount || 0).toLocaleString()}</td>
                  <td>{x.status}</td>
                  <td>{x.paymentStatus || "Unpaid"}</td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
