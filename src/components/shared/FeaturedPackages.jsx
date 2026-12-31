"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function FeaturedPackages() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/packages?limit=3&sort=low-high`
    )
      .then((r) => r.json())
      .then((d) => {
        setItems((d.packages || []).slice(0, 3));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-semibold text-emerald-700">
            POPULAR CHOICES
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-900">
            Featured Catering Packages
          </h2>
        </div>

        <Link
          href="/packages"
          className="font-semibold text-emerald-700"
        >
          View all packages →
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((p) => (
            <article
              key={p._id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <div className="relative h-48 w-full">
                <Image
                  src={
                    p.image ||
                    "https://images.unsplash.com/photo-1555244162-803834f70033?w=900"
                  }
                  alt={p.packageName || "Catering package"}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="space-y-2 p-5">
                <h3 className="text-lg font-bold">
                  {p.packageName}
                </h3>

                <p className="line-clamp-2 text-sm text-slate-600">
                  {p.description}
                </p>

                <p className="font-bold text-emerald-800">
                  ৳
                  {Number(
                    p.pricePerPerson
                  ).toLocaleString()}{" "}
                  / person
                </p>

                <p className="text-xs text-slate-500">
                  Minimum {p.minGuestCount} guests · {p.category}
                </p>

                <Link
                  href={`/packages/${p._id}`}
                  className="btn mt-2 w-full bg-emerald-800 text-white"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !items.length && (
        <p className="rounded-xl bg-slate-50 p-8 text-center text-slate-500">
          No packages published yet.
        </p>
      )}
    </section>
  );
}