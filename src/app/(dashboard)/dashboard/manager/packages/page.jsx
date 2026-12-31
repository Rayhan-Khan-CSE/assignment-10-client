"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  FiPlus,
  FiPackage,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiX,
  FiCoffee,
  FiSearch,
  FiUsers,
  FiDollarSign,
  FiImage,
} from "react-icons/fi";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const emptyForm = {
  packageName: "",
  description: "",
  category: "",
  image: "",
  pricePerPerson: "",
  minGuestCount: "",
  additionalInfo: "",
  isAvailable: true,
  menuItems: [],
};

const emptyMenu = {
  itemName: "",
  image: "",
  description: "",
  category: "",
};

const packageCategories = [
  "Wedding Catering",
  "Corporate Catering",
  "Birthday Catering",
  "Outdoor Catering",
  "Family Event Catering",
  "Other",
];

const foodCategories = [
  "Main Course",
  "Appetizer",
  "Dessert",
  "Beverage",
  "Salad",
  "Other",
];

export default function ManagePackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [menuForm, setMenuForm] = useState(emptyMenu);
  const [editingMenuIndex, setEditingMenuIndex] = useState(null);

  const packageImageRef = useRef(null);
  const menuImageRef = useRef(null);

  // Load manager's packages
  useEffect(() => {
    const controller = new AbortController();

    apiRequest(`${API_URL}/api/manager/packages`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Could not load packages"
          );
        }

        return result;
      })
      .then((result) => {
        setPackages(result.packages || []);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Load packages:", error);
          toast.error(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  // Upload image to existing Next.js ImgBB API
  const uploadImage = async (file) => {
    if (!file) return "";

    const data = new FormData();
    data.append("image", file);

    const response = await fetch("/api/upload-image", {
      method: "POST",
      body: data,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Image upload failed");
    }

    return result.imageUrl;
  };

  // Update package form
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Update menu form
  const handleMenuChange = (e) => {
    const { name, value } = e.target;

    setMenuForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update menu item
  const handleSaveMenuItem = async () => {
    if (
      !menuForm.itemName.trim() ||
      !menuForm.description.trim() ||
      !menuForm.category
    ) {
      toast.warning("Please complete all menu item fields.");
      return;
    }

    try {
      let imageUrl = menuForm.image;

      const file = menuImageRef.current?.files?.[0];

      if (file) {
        imageUrl = await uploadImage(file);
      }

      const newItem = {
        itemName: menuForm.itemName.trim(),
        image: imageUrl,
        description: menuForm.description.trim(),
        category: menuForm.category,
      };

      setForm((previous) => {
        const updatedItems = [...previous.menuItems];

        if (editingMenuIndex !== null) {
          updatedItems[editingMenuIndex] = newItem;
        } else {
          updatedItems.push(newItem);
        }

        return {
          ...previous,
          menuItems: updatedItems,
        };
      });

      setMenuForm(emptyMenu);
      setEditingMenuIndex(null);

      if (menuImageRef.current) {
        menuImageRef.current.value = "";
      }

      toast.success("Menu item saved!");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Edit menu item
  const editMenuItem = (index) => {
    setMenuForm({ ...form.menuItems[index] });
    setEditingMenuIndex(index);

    if (menuImageRef.current) {
      menuImageRef.current.value = "";
    }
  };

  // Remove menu item
  const removeMenuItem = (index) => {
    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));

    if (editingMenuIndex === index) {
      setMenuForm(emptyMenu);
      setEditingMenuIndex(null);
    }

    toast.success("Menu item removed");
  };

  // Open create form
  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm, menuItems: [] });
    setMenuForm(emptyMenu);
    setEditingMenuIndex(null);
    setShowModal(true);

    if (packageImageRef.current) {
      packageImageRef.current.value = "";
    }
  };

  // Open edit form
  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      packageName: item.packageName || "",
      description: item.description || "",
      category: item.category || "",
      image: item.image || "",
      pricePerPerson: item.pricePerPerson ?? "",
      minGuestCount: item.minGuestCount ?? "",
      additionalInfo: item.additionalInfo || "",
      isAvailable: item.isAvailable ?? true,
      menuItems: item.menuItems || [],
    });

    setMenuForm(emptyMenu);
    setEditingMenuIndex(null);
    setShowModal(true);

    if (packageImageRef.current) {
      packageImageRef.current.value = "";
    }
  };

  // Create or update package
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.menuItems.length === 0) {
      toast.warning("Please add at least one menu item.");
      return;
    }

    try {
      setSaving(true);

      let packageImage = form.image;

      const packageFile = packageImageRef.current?.files?.[0];

      if (packageFile) {
        packageImage = await uploadImage(packageFile);
      }

      const packageData = {
        ...form,
        image: packageImage,
        pricePerPerson: Number(form.pricePerPerson),
        minGuestCount: Number(form.minGuestCount),
      };

      const url = editingId
        ? `${API_URL}/api/manager/packages/${editingId}`
        : `${API_URL}/api/manager/packages`;

      const response = await apiRequest(url, {
        method: editingId ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(packageData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not save package"
        );
      }

      if (editingId) {
        setPackages((previous) =>
          previous.map((item) =>
            item._id === editingId ? result.package : item
          )
        );

        toast.success("Package updated successfully!");
      } else {
        setPackages((previous) => [
          result.package,
          ...previous,
        ]);

        toast.success("Package created successfully!");
      }

      setShowModal(false);
      setForm({ ...emptyForm, menuItems: [] });
      setEditingId(null);
    } catch (error) {
      console.error("Save package:", error);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete package
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete "${item.packageName}"?`
    );

    if (!confirmed) return;

    try {
      const response = await apiRequest(
        `${API_URL}/api/manager/packages/${item._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not delete package"
        );
      }

      setPackages((previous) =>
        previous.filter((pkg) => pkg._id !== item._id)
      );

      toast.success("Package deleted successfully!");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Filter packages by name
  const filteredPackages = packages.filter((item) =>
    item.packageName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#174B35]" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#F07824]">
            MANAGER PANEL
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#174B35] sm:text-3xl">
            Manage Catering Packages
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage your catering packages and food menus.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="btn h-12 rounded-xl border-none bg-[#174B35] text-white hover:bg-[#F07824]"
        >
          <FiPlus size={18} />
          Create Package
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <SummaryCard
          icon={<FiPackage size={23} />}
          title="Total Packages"
          value={packages.length}
        />

        <SummaryCard
          icon={<FiCoffee size={23} />}
          title="Available Packages"
          value={packages.filter((item) => item.isAvailable).length}
        />

        <SummaryCard
          icon={<FiUsers size={23} />}
          title="Unavailable Packages"
          value={packages.filter((item) => !item.isAvailable).length}
        />

      </div>

      {/* Search */}
      <div className="relative">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search package by name..."
          className="input h-12 w-full rounded-xl border-[#DCE8DF] bg-white pl-11 focus:border-[#174B35] focus:outline-none"
        />
      </div>

      {/* Package Cards */}
      {filteredPackages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9D9CE] bg-white px-5 py-16 text-center">
          <FiPackage size={40} className="mx-auto text-[#174B35]/40" />

          <h3 className="mt-4 text-lg font-bold text-[#174B35]">
            {search ? "No Matching Packages" : "No Packages Created Yet"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Create your first catering package to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredPackages.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-52 bg-[#E8F0EB]">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.packageName}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#174B35]/40">
                    <FiImage size={45} />
                  </div>
                )}

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                    item.isAvailable
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {item.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174B35]">
                    {item.category}
                  </span>

                  <h2 className="mt-3 text-xl font-extrabold text-[#174B35]">
                    {item.packageName}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {item.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-y border-[#E8F0EB] py-4">
                  <div>
                    <p className="text-xs text-gray-500">
                      Price / Person
                    </p>
                    <p className="mt-1 font-bold text-[#174B35]">
                      ৳{Number(item.pricePerPerson).toLocaleString("en-BD")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Minimum Guests
                    </p>
                    <p className="mt-1 font-bold text-[#174B35]">
                      {item.minGuestCount} Guests
                    </p>
                  </div>
                </div>

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Included Menu</span>
                  <span className="font-bold text-[#174B35]">
                    {item.menuItems?.length || 0} Items
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSelectedPackage(item)}
                    className="btn btn-sm rounded-lg border-none bg-[#E8F0EB] text-[#174B35]"
                  >
                    <FiEye /> View
                  </button>

                  <button
                    onClick={() => openEditModal(item)}
                    className="btn btn-sm rounded-lg border-none bg-orange-50 text-[#F07824]"
                  >
                    <FiEdit2 /> Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item)}
                    className="btn btn-sm rounded-lg border-none bg-red-50 text-red-500"
                  >
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-3 sm:p-6">
          <div className="mx-auto my-4 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between bg-[#174B35] px-5 py-4 text-white">
              <div>
                <h2 className="text-lg font-bold sm:text-xl">
                  {editingId ? "Edit Package" : "Create Package"}
                </h2>
                <p className="mt-1 text-xs text-green-100">
                  Add package details and its food menu.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-white/20"
              >
                <FiX size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-7">

              {/* Package Information */}
              <section className="space-y-4">
                <h3 className="border-b border-[#E8F0EB] pb-2 font-bold text-[#174B35]">
                  Package Information
                </h3>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Package Name *
                  </label>
                  <input
                    name="packageName"
                    value={form.packageName}
                    onChange={handleChange}
                    required
                    placeholder="Enter package name"
                    className="input w-full rounded-xl border-[#DCE8DF]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="Describe your package"
                    className="textarea w-full rounded-xl border-[#DCE8DF]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Catering Category *
                    </label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className="select w-full rounded-xl border-[#DCE8DF]"
                    >
                      <option value="">Select category</option>
                      {packageCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Price Per Person (BDT) *
                    </label>
                    <input
                      type="number"
                      name="pricePerPerson"
                      value={form.pricePerPerson}
                      onChange={handleChange}
                      min="1"
                      required
                      placeholder="500"
                      className="input w-full rounded-xl border-[#DCE8DF]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Minimum Guest Count *
                    </label>
                    <input
                      type="number"
                      name="minGuestCount"
                      value={form.minGuestCount}
                      onChange={handleChange}
                      min="1"
                      required
                      placeholder="20"
                      className="input w-full rounded-xl border-[#DCE8DF]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Package Image
                    </label>
                    <input
                      ref={packageImageRef}
                      type="file"
                      accept="image/*"
                      className="file-input w-full rounded-xl border-[#DCE8DF] text-xs"
                    />

                    {form.image && (
                      <div className="relative mt-3 h-20 w-28 overflow-hidden rounded-lg">
                        <Image
                          src={form.image}
                          alt="Package image"
                          fill
                          unoptimized
                          sizes="112px"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Additional Information
                  </label>
                  <textarea
                    name="additionalInfo"
                    value={form.additionalInfo}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Any additional information..."
                    className="textarea w-full rounded-xl border-[#DCE8DF]"
                  />
                </div>

                <label className="flex items-center gap-3 rounded-xl bg-[#FAFCFA] p-4">
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={form.isAvailable}
                    onChange={handleChange}
                    className="checkbox border-[#174B35] checked:bg-[#174B35]"
                  />
                  <span className="text-sm font-semibold text-[#174B35]">
                    Package is available for booking
                  </span>
                </label>
              </section>

              {/* Menu Items */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8F0EB] pb-2">
                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      Included Menu Items
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Add multiple food items to this package.
                    </p>
                  </div>

                  <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-bold text-[#174B35]">
                    {form.menuItems.length} Items
                  </span>
                </div>

                <div className="space-y-3 rounded-xl border border-[#E8F0EB] bg-[#FAFCFA] p-4">
                  <h4 className="text-sm font-bold text-[#174B35]">
                    {editingMenuIndex !== null
                      ? "Edit Menu Item"
                      : "Add Menu Item"}
                  </h4>

                  <input
                    name="itemName"
                    value={menuForm.itemName}
                    onChange={handleMenuChange}
                    placeholder="Food item name"
                    className="input w-full rounded-lg border-[#DCE8DF] bg-white"
                  />

                  <select
                    name="category"
                    value={menuForm.category}
                    onChange={handleMenuChange}
                    className="select w-full rounded-lg border-[#DCE8DF] bg-white"
                  >
                    <option value="">Select food category</option>
                    {foodCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <textarea
                    name="description"
                    value={menuForm.description}
                    onChange={handleMenuChange}
                    placeholder="Short description"
                    rows={2}
                    className="textarea w-full rounded-lg border-[#DCE8DF] bg-white"
                  />

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                      Item Image (Optional)
                    </label>
                    <input
                      ref={menuImageRef}
                      type="file"
                      accept="image/*"
                      className="file-input w-full rounded-lg border-[#DCE8DF] bg-white text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleSaveMenuItem}
                      className="btn btn-sm rounded-lg border-none bg-[#174B35] text-white hover:bg-[#F07824]"
                    >
                      <FiPlus />
                      {editingMenuIndex !== null
                        ? "Update Item"
                        : "Add Item"}
                    </button>

                    {editingMenuIndex !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuForm(emptyMenu);
                          setEditingMenuIndex(null);

                          if (menuImageRef.current) {
                            menuImageRef.current.value = "";
                          }
                        }}
                        className="btn btn-sm rounded-lg border-gray-200 bg-white"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Menu list */}
                <div className="space-y-3">
                  {form.menuItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8F0EB] bg-white p-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#E8F0EB]">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.itemName}
                              fill
                              unoptimized
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#174B35]">
                              <FiCoffee size={20} />
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-bold text-[#174B35]">
                            {item.itemName}
                          </p>
                          <p className="text-xs text-[#F07824]">
                            {item.category}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => editMenuItem(index)}
                          className="btn btn-sm bg-orange-50 text-[#F07824]"
                        >
                          <FiEdit2 /> Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => removeMenuItem(index)}
                          className="btn btn-sm bg-red-50 text-red-500"
                        >
                          <FiTrash2 /> Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  {form.menuItems.length === 0 && (
                    <p className="rounded-xl border border-dashed border-[#C9D9CE] p-5 text-center text-sm text-gray-500">
                      No menu items added yet.
                    </p>
                  )}
                </div>
              </section>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#E8F0EB] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="btn rounded-xl border-[#E8F0EB] bg-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn rounded-xl border-none bg-[#174B35] text-white hover:bg-[#F07824]"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Package"
                      : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Package Details */}
      {selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white">
            <div className="flex items-center justify-between bg-[#174B35] px-5 py-4 text-white">
              <h2 className="font-bold">Package Details</h2>
              <button
                type="button"
                onClick={() => setSelectedPackage(null)}
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-7">
              {selectedPackage.image && (
                <div className="relative h-52 overflow-hidden rounded-xl">
                  <Image
                    src={selectedPackage.image}
                    alt={selectedPackage.packageName}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="object-cover"
                  />
                </div>
              )}

              <div>
                <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-bold text-[#174B35]">
                  {selectedPackage.category}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-[#174B35]">
                  {selectedPackage.packageName}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  {selectedPackage.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#FAFCFA] p-4">
                  <FiDollarSign className="text-[#F07824]" size={22} />
                  <p className="mt-2 text-xs text-gray-500">
                    Price Per Person
                  </p>
                  <p className="font-bold text-[#174B35]">
                    ৳{Number(selectedPackage.pricePerPerson).toLocaleString("en-BD")}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FAFCFA] p-4">
                  <FiUsers className="text-[#F07824]" size={22} />
                  <p className="mt-2 text-xs text-gray-500">
                    Minimum Guests
                  </p>
                  <p className="font-bold text-[#174B35]">
                    {selectedPackage.minGuestCount}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#174B35]">
                  Included Menu
                </h3>

                <div className="mt-3 space-y-3">
                  {(selectedPackage.menuItems || []).map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-[#E8F0EB] p-3"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#E8F0EB]">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.itemName}
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#174B35]">
                            <FiCoffee />
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#174B35]">
                          {item.itemName}
                        </p>
                        <p className="text-xs text-[#F07824]">
                          {item.category}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPackage.additionalInfo && (
                <div>
                  <h3 className="font-bold text-[#174B35]">
                    Additional Information
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    {selectedPackage.additionalInfo}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Small reusable summary card
function SummaryCard({ icon, title, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F0EB] text-[#174B35]">
        {icon}
      </div>

      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-extrabold text-[#174B35]">
          {value}
        </h3>
      </div>
    </div>
  );
}
