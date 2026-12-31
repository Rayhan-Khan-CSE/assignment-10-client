"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function PackagesPage() {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories
  useEffect(() => {
    fetch(`${API}/api/categories`)
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.categories || []);
      })
      .catch(() => {});
  }, []);

  // Load packages with filters
  useEffect(() => {
    const c = new AbortController();

    const t = setTimeout(async () => {
      try {
        setLoading(true);

        const q = new URLSearchParams({
          page: String(page),
          limit: "9",
        });

        if (search) q.set("search", search);
        if (category) q.set("category", category);
        if (min) q.set("minPrice", min);
        if (max) q.set("maxPrice", max);
        if (sort) q.set("sort", sort);

        const r = await fetch(
          `${API}/api/packages?${q}`,
          { signal: c.signal }
        );

        const d = await r.json();

        if (!r.ok) {
          throw new Error(d.message);
        }

        setRows(d.packages || []);
        setPagination(d.pagination || {});
        setError("");
      } catch (e) {
        if (e.name !== "AbortError") {
          setError(e.message);
        }
      } finally {
        if (!c.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [search, category, min, max, sort, page]);

  // Clear filters
  const clear = () => {
    setSearch("");
    setCategory("");
    setMin("");
    setMax("");
    setSort("");
    setPage(1);
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-7 px-4 py-10">
      {/* Page Heading */}
      <div className="text-center">
        <p className="font-semibold text-emerald-700">
          CATERING COLLECTION
        </p>

        <h1 className="mt-2 text-3xl font-bold md:text-4xl">
          Explore Catering Packages
        </h1>

        <p className="mt-2 text-slate-600">
          Find a package that fits your event and budget.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="grid gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <input
          className="input input-bordered w-full"
          placeholder="Search package..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="select select-bordered"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>

          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          className="input input-bordered"
          type="number"
          min="0"
          placeholder="Min price"
          value={min}
          onChange={(e) => {
            setMin(e.target.value);
            setPage(1);
          }}
        />

        <input
          className="input input-bordered"
          type="number"
          min="0"
          placeholder="Max price"
          value={max}
          onChange={(e) => {
            setMax(e.target.value);
            setPage(1);
          }}
        />

        <select
          className="select select-bordered"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Newest</option>
          <option value="low-high">
            Price: Low to High
          </option>
          <option value="high-low">
            Price: High to Low
          </option>
        </select>

        <button
          onClick={clear}
          className="btn btn-outline sm:col-span-2 lg:col-span-5"
        >
          Clear filters
        </button>
      </div>

      <p className="text-sm text-slate-500">
        {pagination.total || 0} packages found
      </p>

      {error && (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        /* Package Cards */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
            <article
              key={p._id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-52 w-full">
                <Image
                  src={
                    p.image ||
                    "https://images.unsplash.com/photo-1555244162-803834f70033?w=900"
                  }
                  alt={p.packageName}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="space-y-3 p-5">
                <p className="text-sm font-semibold text-emerald-700">
                  {p.categoryName || p.category}
                </p>

                <h2 className="text-xl font-bold">
                  {p.packageName}
                </h2>

                <p className="line-clamp-2 text-sm text-slate-600">
                  {p.description}
                </p>

                <div className="flex justify-between text-sm">
                  <b>
                    ৳{Number(
                      p.pricePerPerson
                    ).toLocaleString()} / person
                  </b>

                  <span>
                    Min {p.minGuestCount} guests
                  </span>
                </div>

                <Link
                  href={`/packages/${p._id}`}
                  className="btn w-full bg-emerald-700 text-white"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !rows.length && !error && (
        <p className="rounded-xl bg-slate-50 p-10 text-center">
          No packages match your filters.
        </p>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-4">
        <button
          className="btn btn-outline"
          disabled={page <= 1 || loading}
          onClick={() => setPage((x) => x - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {pagination.totalPages || 1}
        </span>

        <button
          className="btn btn-outline"
          disabled={
            page >= (pagination.totalPages || 1) ||
            loading
          }
          onClick={() => setPage((x) => x + 1)}
        >
          Next
        </button>
      </div>
    </main>
  );
}