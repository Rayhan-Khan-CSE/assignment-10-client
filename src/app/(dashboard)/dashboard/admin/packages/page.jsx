
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminPackagesPage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [packageName, setPackageName] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Load packages
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiFetch(
        `/api/admin/all-packages?search=${encodeURIComponent(search)}`
      );
      setRows(data.packages || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Fetch packages when search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 250);

    return () => clearTimeout(timer);
  }, [load]);

  // Open edit modal
  const openEditModal = (p) => {
    setSelectedPackage(p);
    setPackageName(p.packageName || "");
    setPricePerPerson(p.pricePerPerson || "");
    setDescription(p.description || "");
    setError("");
  };

  // Close edit modal
  const closeEditModal = () => {
    if (saving) return;
    setSelectedPackage(null);
    setError("");
  };

  // Update package
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !packageName.trim() ||
      !pricePerPerson ||
      Number(pricePerPerson) <= 0
    ) {
      setError("Please enter a valid package name and price.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await apiFetch(
        `/api/admin/all-packages/${selectedPackage._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            packageName: packageName.trim(),
            pricePerPerson: Number(pricePerPerson),
            description,
          }),
        }
      );

      setSelectedPackage(null);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  // Show / Hide package
  const visibility = async (p) => {
    try {
      await apiFetch(
        `/api/admin/all-packages/${p._id}/visibility`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isAvailable: p.isAvailable === false,
          }),
        }
      );

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  // Delete package
  const remove = async (p) => {
    if (!confirm("Package delete/archive করবেন?")) return;

    try {
      await apiFetch(`/api/admin/all-packages/${p._id}`, {
        method: "DELETE",
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Manage Packages
        </h1>
        <p className="text-sm text-slate-500">
          All managers catering packages.
        </p>
      </div>

      {/* Search */}
      <input
        type="text"
        className="input input-bordered w-full max-w-md bg-white"
        placeholder="Search package name"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Error Message */}
      {error && !selectedPackage && (
        <p className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {/* Packages Table */}
      {loading ? (
        <p className="py-5 text-center">Loading packages...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Package</th>
                <th>Manager ID</th>
                <th>Category</th>
                <th>Price/person</th>
                <th>Min guests</th>
                <th>Visibility</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div className="font-semibold">
                      {p.packageName}
                    </div>
                    <div className="max-w-xs truncate text-xs text-slate-500">
                      {p.description}
                    </div>
                  </td>

                  <td>{p.managerId}</td>
                  <td>{p.category}</td>

                  <td>
                    ৳{Number(p.pricePerPerson || 0).toLocaleString()}
                  </td>

                  <td>{p.minGuestCount}</td>

                  <td>
                    <span
                      className={`badge ${
                        p.isAvailable === false
                          ? "badge-error"
                          : "badge-success"
                      }`}
                    >
                      {p.isAvailable === false ? "Hidden" : "Visible"}
                    </span>
                  </td>

                  <td>
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => openEditModal(p)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => visibility(p)}
                      >
                        {p.isAvailable === false ? "Show" : "Hide"}
                      </button>

                      <button
                        className="btn btn-sm btn-error"
                        onClick={() => remove(p)}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="7" className="py-8 text-center">
                    No packages found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Package Modal */}
      {selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Edit Package
              </h2>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="btn btn-sm btn-circle btn-ghost"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Package Name
                </label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Price Per Person (BDT)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input input-bordered w-full"
                  value={pricePerPerson}
                  onChange={(e) => setPricePerPerson(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  className="textarea textarea-bordered w-full"
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {error && selectedPackage && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn bg-[#174B35] text-white hover:bg-[#103B29]"
                  disabled={saving}
                >
                  {saving ? "Updating..." : "Update Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
