"use client";

import { useEffect, useState } from "react";

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/reviews`
    )
      .then((r) => r.json())
      .then((d) => {
        setReviews(d.reviews || []);
      })
      .catch(() => {});
  }, []);

  if (!reviews.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-6 text-center">
        <p className="font-semibold text-emerald-700">
          CUSTOMER STORIES
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          What Customers Say
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, 6).map((r) => (
          <article
            key={r._id}
            className="rounded-2xl border bg-white p-5 shadow-sm"
          >
            <p className="text-amber-500">
              {"★".repeat(r.rating || 5)}
            </p>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              “{r.comment || "Great catering service."}”
            </p>

            <p className="mt-4 font-bold">
              {r.customerName || "CaterPro Customer"}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}