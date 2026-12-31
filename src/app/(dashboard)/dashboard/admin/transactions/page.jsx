"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminTransactionsPage() {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/admin/all-transactions")
      .then((d) => {
        setRows(d.transactions || []);
        setSummary(d.summary || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const success = summary.find((x) => x._id === "Success");

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">
          Transactions
        </h1>
        <p className="text-sm text-slate-500">
          Verified payment records and platform revenue.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((x) => (
          <div
            key={x._id}
            className="rounded-xl border bg-white p-4"
          >
            <p className="text-sm text-slate-500">
              {x._id || "Unknown"}
            </p>
            <p className="text-xl font-bold">
              {x.count} transactions
            </p>
            <p className="text-sm">
              ৳{Number(x.amount || 0).toLocaleString()}
            </p>
          </div>
        ))}

        <div className="rounded-xl border bg-emerald-50 p-4">
          <p className="text-sm">
            Verified Revenue
          </p>
          <p className="text-xl font-bold">
            ৳{Number(success?.amount || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {error && (
        <p className="bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading transactions...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Booking</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((x) => (
                <tr key={x._id}>
                  <td className="font-mono text-xs">
                    {x.tranId || x.transactionId || x._id}
                  </td>
                  <td>{x.bookingId}</td>
                  <td>{x.customerId}</td>
                  <td>
                    ৳{Number(x.amount || 0).toLocaleString()}
                  </td>
                  <td>
                    {x.paymentMethod || "SSLCommerz"}
                  </td>
                  <td>{x.status}</td>
                  <td>
                    {x.createdAt
                      ? new Date(x.createdAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No transactions yet.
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