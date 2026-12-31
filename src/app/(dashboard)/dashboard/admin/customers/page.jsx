"use client";
import { apiRequest } from "@/lib/api";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  FiUsers,
  FiSearch,
  FiEye,
  FiMail,
  FiCalendar,
  FiShield,
  FiUserCheck,
  FiRefreshCw,
  FiX,
  FiAlertCircle,
  FiCheckCircle,
  FiUser,
  FiChevronDown,
  FiArrowRight,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);

  // Change Role Modal States
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleCustomer, setRoleCustomer] = useState(null);
  const [newRole, setNewRole] = useState("manager");
  const [roleError, setRoleError] = useState("");

  // Fetch all customers
  const fetchCustomers = useCallback(async (signal) => {
    try {
      setError("");

      const response = await apiRequest(`${API_URL}/api/admin/customers`, {
        method: "GET",
        credentials: "include",
        signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load customers");
      }

      setCustomers(data.customers || []);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Customer Fetch Error:", error);
        setError(error.message || "Something went wrong");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Load customers when page opens
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchCustomers(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchCustomers]);

  // Refresh customers
  const handleRefresh = () => {
    setLoading(true);
    fetchCustomers();
  };

  // Search customers by name or email
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText)
    );
  });

  // View customer details
  const handleViewDetails = async (customerId) => {
    try {
      setDetailsLoading(true);
      setSelectedCustomer(null);

      const response = await apiRequest(
        `${API_URL}/api/admin/customers/${customerId}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load customer details");
      }

      setSelectedCustomer(data.customer);
    } catch (error) {
      console.error("Customer Details Error:", error);
      setError(error.message || "Failed to load customer details");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Open Change Role Modal
  const handleOpenRoleModal = (customer) => {
    setRoleCustomer(customer);
    setNewRole("manager");
    setRoleError("");
    setRoleModalOpen(true);
  };

  // Close Change Role Modal
  const handleCloseRoleModal = () => {
    if (updatingId) return;

    setRoleModalOpen(false);
    setRoleCustomer(null);
    setRoleError("");
  };

  // Change customer role
  const handleChangeRole = async () => {
    if (!roleCustomer) return;

    if (!["admin", "manager"].includes(newRole)) {
      setRoleError("Please select a valid role.");
      return;
    }

    try {
      setUpdatingId(roleCustomer._id);
      setRoleError("");

      const response = await apiRequest(
        `${API_URL}/api/admin/customers/${roleCustomer._id}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ role: newRole }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change customer role");
      }

      // Remove promoted customer from customer list
      setCustomers((previousCustomers) =>
        previousCustomers.filter(
          (item) => item._id !== roleCustomer._id
        )
      );

      // Close customer details modal if open
      if (selectedCustomer?._id === roleCustomer._id) {
        setSelectedCustomer(null);
      }

      // Close role modal
      setRoleModalOpen(false);
      setRoleCustomer(null);
      setRoleError("");

      // Show success message inside the page
      setError("");
      setSuccessMessage(
        data.message || "Customer role updated successfully"
      );
    } catch (error) {
      console.error("Change Role Error:", error);
      setRoleError(error.message || "Failed to change customer role");
    } finally {
      setUpdatingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Success message
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  return (
    <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#F07824]">
              <FiUsers size={17} />
              Admin Dashboard
            </div>

            <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
              Manage Customers
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              View customer information and manage account roles.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-lg border border-[#174B35]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#174B35] transition hover:bg-[#E8F0EB] disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            <FiCheckCircle size={20} />
            {successMessage}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Customers
                </p>

                <h2 className="mt-2 text-3xl font-bold text-[#174B35]">
                  {customers.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#E8F0EB] p-3 text-[#174B35]">
                <FiUsers size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8F0EB] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Search Results
                </p>

                <h2 className="mt-2 text-3xl font-bold text-[#F07824]">
                  {filteredCustomers.length}
                </h2>
              </div>

              <div className="rounded-xl bg-orange-50 p-3 text-[#F07824]">
                <FiSearch size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="rounded-xl border border-[#E8F0EB] bg-white p-4 shadow-sm sm:p-5">
          <label className="mb-2 block text-sm font-semibold text-[#174B35]">
            Search Customers
          </label>

          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              placeholder="Search by customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#174B35] focus:ring-2 focus:ring-[#174B35]/10"
            />
          </div>
        </div>

        {/* Customer List */}
        <div className="overflow-hidden rounded-xl border border-[#E8F0EB] bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-bold text-[#174B35]">
              Registered Customers
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              All customer accounts registered on CaterPro.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-[#174B35]"></span>

              <p className="mt-3 text-sm text-gray-500">
                Loading customers...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <FiAlertCircle size={35} className="text-red-500" />

              <p className="mt-3 font-semibold text-red-600">
                {error}
              </p>

              <button
                onClick={handleRefresh}
                className="mt-4 rounded-lg bg-[#174B35] px-5 py-2 text-sm font-semibold text-white hover:bg-[#103b29]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredCustomers.length === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <FiUsers size={40} className="text-gray-300" />

              <h3 className="mt-4 font-semibold text-gray-700">
                No customers found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {search
                  ? "Try searching with another name or email."
                  : "No registered customers are available."}
              </p>
            </div>
          )}

          {/* Desktop Table */}
          {!loading && !error && filteredCustomers.length > 0 && (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#E8F0EB]/60 text-xs uppercase text-[#174B35]">
                    <tr>
                      <th className="px-5 py-4 font-bold">Customer</th>
                      <th className="px-5 py-4 font-bold">Email</th>
                      <th className="px-5 py-4 font-bold">Joined</th>
                      <th className="px-5 py-4 font-bold">Role</th>
                      <th className="px-5 py-4 text-center font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="transition hover:bg-[#FAFCFA]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] font-bold text-[#174B35]">
                              {customer.image ? (
                                <Image
                                  src={customer.image}
                                  alt={customer.name}
                                  width={44}
                                  height={44}
                                  unoptimized
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                customer.name?.charAt(0).toUpperCase() || "C"
                              )}
                            </div>

                            <span className="font-semibold text-gray-700">
                              {customer.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {customer.email}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(customer.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174B35]">
                            Customer
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleViewDetails(customer._id)}
                              title="View Details"
                              className="rounded-lg bg-[#E8F0EB] p-2.5 text-[#174B35] transition hover:bg-[#d6e7dc]"
                            >
                              <FiEye size={17} />
                            </button>

                            <button
                              onClick={() => handleOpenRoleModal(customer)}
                              disabled={updatingId === customer._id}
                              title="Change Role"
                              className="flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2.5 text-xs font-semibold text-[#F07824] transition hover:bg-orange-100 disabled:opacity-50"
                            >
                              <FiUserCheck size={16} />
                              Change Role
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile and Tablet Cards */}
              <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer._id}
                    className="rounded-xl border border-gray-100 bg-[#FAFCFA] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] font-bold text-[#174B35]">
                        {customer.image ? (
                          <Image
                            src={customer.image}
                            alt={customer.name}
                            width={48}
                            height={48}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          customer.name?.charAt(0).toUpperCase() || "C"
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="wrap-break-words font-bold text-[#174B35]">
                          {customer.name}
                        </h3>

                        <p className="mt-1 break-all text-xs text-gray-500">
                          {customer.email}
                        </p>

                        <span className="mt-2 inline-block rounded-full bg-[#E8F0EB] px-3 py-1 text-xs font-semibold text-[#174B35]">
                          Customer
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                      <span className="text-xs text-gray-500">
                        Joined: {formatDate(customer.createdAt)}
                      </span>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetails(customer._id)}
                          className="rounded-lg bg-[#E8F0EB] p-2.5 text-[#174B35]"
                          title="View Details"
                        >
                          <FiEye size={17} />
                        </button>

                        <button
                          onClick={() => handleOpenRoleModal(customer)}
                          disabled={updatingId === customer._id}
                          className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-[#F07824] disabled:opacity-50"
                        >
                          <FiUserCheck size={15} />
                          Change Role
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Customer Details Modal */}
      {(detailsLoading || selectedCustomer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            {detailsLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <span className="loading loading-spinner loading-lg text-[#174B35]"></span>

                <p className="mt-3 text-sm text-gray-500">
                  Loading customer details...
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#174B35]">
                      Customer Details
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Customer account information
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedCustomer(null)}
                    className="rounded-lg bg-gray-100 p-2 text-gray-500 transition hover:bg-gray-200"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] text-2xl font-bold text-[#174B35]">
                      {selectedCustomer.image ? (
                        <Image
                          src={selectedCustomer.image}
                          alt={selectedCustomer.name}
                          width={80}
                          height={80}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        selectedCustomer.name?.charAt(0).toUpperCase() || "C"
                      )}
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-[#174B35]">
                      {selectedCustomer.name}
                    </h3>

                    <span className="mt-2 rounded-full bg-[#E8F0EB] px-4 py-1 text-xs font-bold text-[#174B35]">
                      {selectedCustomer.role}
                    </span>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="flex items-start gap-3 rounded-lg bg-[#FAFCFA] p-3">
                      <FiMail className="mt-1 shrink-0 text-[#F07824]" />

                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">
                          Email Address
                        </p>

                        <p className="mt-1 break-all text-sm font-semibold text-gray-700">
                          {selectedCustomer.email || "Not available"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-[#FAFCFA] p-3">
                      <FiCalendar className="mt-1 shrink-0 text-[#F07824]" />

                      <div>
                        <p className="text-xs text-gray-500">
                          Registration Date
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-700">
                          {formatDate(selectedCustomer.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-[#FAFCFA] p-3">
                      <FiShield className="mt-1 shrink-0 text-[#F07824]" />

                      <div>
                        <p className="text-xs text-gray-500">
                          Email Verification
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                          {selectedCustomer.emailVerified ? (
                            <>
                              <FiCheckCircle className="text-green-600" />
                              Verified
                            </>
                          ) : (
                            <>
                              <FiAlertCircle className="text-orange-500" />
                              Not Verified
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-[#FAFCFA] p-3">
                      <FiUsers className="mt-1 shrink-0 text-[#F07824]" />

                      <div>
                        <p className="text-xs text-gray-500">
                          Total Bookings
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-700">
                          {selectedCustomer.totalBookings ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      onClick={() => setSelectedCustomer(null)}
                      className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      Close
                    </button>

                    <button
                      onClick={() => handleOpenRoleModal(selectedCustomer)}
                      disabled={updatingId === selectedCustomer._id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F07824] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#d96517] disabled:opacity-50"
                    >
                      <FiUserCheck size={17} />
                      Change Role
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Change Customer Role Modal */}
      {roleModalOpen && roleCustomer && (
        <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-[#174B35]">
                  Change Customer Role
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Update this customer account role.
                </p>
              </div>

              <button
                onClick={handleCloseRoleModal}
                disabled={!!updatingId}
                className="rounded-lg bg-gray-100 p-2 text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="p-5 sm:p-6">

              {/* Customer Information */}
              <div className="flex items-center gap-3 rounded-xl bg-[#FAFCFA] p-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0EB] font-bold text-[#174B35]">
                  {roleCustomer.image ? (
                    <Image
                      src={roleCustomer.image}
                      alt={roleCustomer.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    roleCustomer.name?.charAt(0).toUpperCase() || "C"
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="wrap-break-words font-bold text-[#174B35]">
                    {roleCustomer.name}
                  </h3>

                  <p className="break-all text-xs text-gray-500">
                    {roleCustomer.email}
                  </p>
                </div>
              </div>

              {/* Role Selection */}
              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select New Role
                </label>

                <div className="relative">
                  <select
                    value={newRole}
                    onChange={(e) => {
                      setNewRole(e.target.value);
                      setRoleError("");
                    }}
                    disabled={!!updatingId}
                    className="w-full appearance-none rounded-lg border border-gray-200 bg-[#FAFCFA] px-4 py-3 pr-10 text-sm font-medium text-gray-700 outline-none transition focus:border-[#174B35] focus:ring-2 focus:ring-[#174B35]/10"
                  >
                    <option value="manager">Catering Manager</option>
                    <option value="admin">Admin</option>
                  </select>

                  <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                </div>
              </div>

              {/* Selected Role Information */}
              <div className="mt-4 rounded-lg border border-[#E8F0EB] bg-[#E8F0EB]/50 p-3">
                <div className="flex items-start gap-2">
                  <FiShield className="mt-0.5 shrink-0 text-[#174B35]" />

                  <div>
                    <p className="text-sm font-semibold text-[#174B35]">
                      {newRole === "admin"
                        ? "Admin Access"
                        : "Manager Access"}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      {newRole === "admin"
                        ? "This customer will receive administrator privileges and access to admin dashboard features."
                        : "This customer will become a catering manager and receive access to manager dashboard features."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {roleError && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <FiAlertCircle className="mt-0.5 shrink-0" />
                  <p>{roleError}</p>
                </div>
              )}

              {/* Modal Buttons */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  onClick={handleCloseRoleModal}
                  disabled={!!updatingId}
                  className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleChangeRole}
                  disabled={!!updatingId}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F07824] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#d96517] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updatingId ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      Confirm Change
                      <FiArrowRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
