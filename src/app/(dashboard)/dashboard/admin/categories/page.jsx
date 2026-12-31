
"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const d = await apiFetch("/api/categories");
      setItems(d.categories || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 0);

    return () => clearTimeout(timer);
  }, [load]);

  const create = async (e) => {
    e.preventDefault();

    try {
      setBusy(true);

      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name, description, image }),
      });

      setName("");
      setDescription("");
      setImage("");

      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = async (item) => {
    const name = prompt("Category name", item.name);
    if (name === null) return;

    const description = prompt(
      "Description",
      item.description || ""
    );

    if (description === null) return;

    try {
      await apiFetch(`/api/categories/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, description }),
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("এই category delete করতে চান?")) return;

    try {
      await apiFetch(`/api/categories/${id}`, {
        method: "DELETE",
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const toggle = async (item) => {
    try {
      await apiFetch(`/api/categories/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: item.isActive === false,
        }),
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Manage Categories
        </h1>
        <p className="text-sm text-slate-500">
          Create and manage catering categories.
        </p>
      </div>

      <form
        onSubmit={create}
        className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2"
      >
        <input
          className="input input-bordered w-full"
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="input input-bordered w-full"
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />

        <textarea
          className="textarea textarea-bordered sm:col-span-2"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          disabled={busy}
          className="btn bg-emerald-700 text-white sm:col-span-2"
        >
          {busy ? "Saving..." : "Add Category"}
        </button>
      </form>

      {error && (
        <p className="rounded bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {items.map((x) => (
                <tr key={x._id}>
                  <td className="font-semibold">{x.name}</td>
                  <td>{x.description || "—"}</td>
                  <td>
                    {x.isActive === false ? "Inactive" : "Active"}
                  </td>

                  <td className="flex gap-2">
                    <button
                      className="btn btn-sm"
                      onClick={() => edit(x)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm"
                      onClick={() => toggle(x)}
                    >
                      {x.isActive === false
                        ? "Activate"
                        : "Deactivate"}
                    </button>

                    <button
                      className="btn btn-sm btn-error"
                      onClick={() => remove(x._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {!items.length && (
                <tr>
                  <td colSpan="4" className="text-center">
                    No categories yet.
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
