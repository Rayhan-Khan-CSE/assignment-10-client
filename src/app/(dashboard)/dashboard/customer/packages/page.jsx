"use client";
import { apiRequest } from "@/lib/api";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

import {
    FiSearch,
    FiPackage,
    FiUsers,
    FiArrowRight,
    FiRefreshCw,
    FiAlertCircle,
    FiTag,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CustomerPackagesPage() {
    const { data: session, isPending } = authClient.useSession();

    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // Fetch available packages
    const fetchPackages = async (signal) => {
        try {
            setError("");

            const response = await apiRequest(
                `${API_URL}/api/customer/packages`,
                {
                    method: "GET",
                    credentials: "include",
                    signal,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load packages"
                );
            }

            setPackages(data.packages || []);

        } catch (error) {
            if (error.name !== "AbortError") {
                setError(error.message || "Something went wrong");
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    };

    // Load packages after login
    useEffect(() => {
        if (isPending || !session?.user?.id) return;

        const controller = new AbortController();

        const timer = setTimeout(() => {
            fetchPackages(controller.signal);
        }, 0);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [isPending, session?.user?.id]);

    // Get unique categories
    const categories = [
        "All",
        ...new Set(
            packages
                .map((item) => item.category)
                .filter(Boolean)
        ),
    ];

    // Search and category filtering
    const filteredPackages = packages.filter((item) => {
        const packageName = item.packageName || item.name || "";
        const category = item.category || "";

        const matchesSearch =
            packageName.toLowerCase().includes(search.toLowerCase()) ||
            category.toLowerCase().includes(search.toLowerCase()) ||
            (item.description || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Format price
    const formatPrice = (price) => {
        return `৳${Number(price || 0).toLocaleString("en-BD")}`;
    };

    // Refresh packages
    const handleRefresh = () => {
        setLoading(true);
        setError("");
        fetchPackages();
    };

    // Loading screen
    if (isPending || (session?.user && loading)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <span className="loading loading-spinner loading-lg text-[#174B35]"></span>

                    <p className="mt-3 text-sm text-gray-500">
                        Loading catering packages...
                    </p>
                </div>
            </div>
        );
    }

    // Login required
    if (!session?.user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center px-4">
                <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">

                    <FiPackage className="mx-auto text-5xl text-[#174B35]" />

                    <h2 className="mt-4 text-xl font-bold text-gray-800">
                        Login Required
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Please login to explore our catering packages.
                    </p>

                    <Link
                        href="/signin"
                        className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#103B29]"
                    >
                        Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAFCFA] p-4 sm:p-6 lg:p-8">

            {/* Page Header */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <p className="mb-1 text-sm font-semibold text-[#F07824]">
                        CUSTOMER DASHBOARD
                    </p>

                    <h1 className="text-2xl font-bold text-[#174B35] sm:text-3xl">
                        Explore Catering Packages
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Discover the perfect catering package for your special event.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="btn w-full border border-[#174B35] bg-white text-[#174B35] hover:bg-[#E8F0EB] sm:w-auto"
                >
                    <FiRefreshCw size={16} />
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* Search and Filter */}
            <div className="mb-7 rounded-xl border border-[#E8F0EB] bg-white p-4 shadow-sm sm:p-5">

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                    {/* Search */}
                    <div className="relative w-full lg:max-w-md">

                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search packages..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input w-full border-gray-200 bg-[#FAFCFA] pl-10 focus:border-[#174B35] focus:outline-none"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="flex flex-wrap gap-2">

                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                    selectedCategory === category
                                        ? "bg-[#174B35] text-white"
                                        : "bg-[#E8F0EB] text-[#174B35] hover:bg-[#d5e5da]"
                                }`}
                            >
                                {category}
                            </button>
                        ))}

                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">

                    <div className="flex items-center gap-2 text-red-700">
                        <FiAlertCircle />

                        <p className="text-sm font-medium">
                            {error}
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        className="mt-3 text-sm font-semibold text-red-700 underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Package Count */}
            <div className="mb-5 flex items-center justify-between">

                <div>
                    <h2 className="text-lg font-bold text-gray-800">
                        Available Packages
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {filteredPackages.length} package(s) found
                    </p>
                </div>

                <div className="hidden items-center gap-2 rounded-lg bg-[#E8F0EB] px-3 py-2 text-sm font-medium text-[#174B35] sm:flex">
                    <FiPackage />
                    Our Packages
                </div>
            </div>

            {/* Packages Grid */}
            {filteredPackages.length > 0 ? (

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">

                    {filteredPackages.map((item) => {

                        const packageId = item._id;

                        const packageName =
                            item.packageName ||
                            item.name ||
                            "Catering Package";

                        const image =
                            item.image ||
                            item.imageUrl ||
                            item.packageImage;

                        const price =
                            item.pricePerPerson ||
                            item.price ||
                            0;

                        return (
                            <div
                                key={packageId}
                                className="group overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                            >

                                {/* Package Image */}
                                <div className="relative h-52 overflow-hidden bg-[#E8F0EB]">

                                    {image ? (
                                        <Image
                                            src={image}
                                            alt={packageName}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                            className="object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">
                                            <FiPackage className="text-6xl text-[#174B35]" />
                                        </div>
                                    )}

                                    {/* Category Badge */}
                                    {item.category && (
                                        <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#174B35] shadow">
                                            {item.category}
                                        </span>
                                    )}

                                </div>

                                {/* Package Information */}
                                <div className="p-5">

                                    <h3 className="line-clamp-1 text-xl font-bold text-[#174B35]">
                                        {packageName}
                                    </h3>

                                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                                        {item.description ||
                                            "Enjoy delicious food and professional catering service for your special event."}
                                    </p>

                                    {/* Price */}
                                    <div className="mt-5 rounded-xl bg-[#E8F0EB] p-4">

                                        <p className="text-xs font-medium text-gray-500">
                                            Price Per Person
                                        </p>

                                        <p className="mt-1 text-2xl font-bold text-[#174B35]">
                                            {formatPrice(price)}
                                        </p>
                                    </div>

                                    {/* Guest Information */}
                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">

                                        <div className="flex items-center gap-2">
                                            <FiUsers className="text-[#F07824]" />

                                            <span>
                                                {item.minGuests
                                                    ? `Min. ${item.minGuests} guests`
                                                    : item.minimumGuests
                                                        ? `Min. ${item.minimumGuests} guests`
                                                        : "Guest-friendly package"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <FiTag className="text-[#F07824]" />

                                            <span>
                                                {item.category || "Catering"}
                                            </span>
                                        </div>

                                    </div>

                                    {/* Details Button */}
                                    <Link
                                        href={`/packages/${packageId}`}
                                        className="btn mt-5 w-full border-none bg-[#174B35] text-white hover:bg-[#103B29]"
                                    >
                                        View Package Details
                                        <FiArrowRight />
                                    </Link>

                                </div>
                            </div>
                        );
                    })}

                </div>

            ) : (

                /* Empty State */
                <div className="rounded-2xl border border-dashed border-[#174B35]/30 bg-white px-5 py-14 text-center">

                    <FiPackage className="mx-auto text-5xl text-[#174B35]" />

                    <h3 className="mt-4 text-xl font-bold text-gray-800">
                        No Packages Found
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                        {packages.length === 0
                            ? "There are currently no available catering packages."
                            : "No packages match your search. Try another keyword or category."}
                    </p>

                    <button
                        onClick={() => {
                            setSearch("");
                            setSelectedCategory("All");
                        }}
                        className="btn mt-5 border-none bg-[#174B35] text-white hover:bg-[#103B29]"
                    >
                        Clear Filters
                    </button>

                </div>
            )}

        </div>
    );
}
