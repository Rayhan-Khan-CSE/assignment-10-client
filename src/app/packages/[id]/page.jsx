
"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function PackageDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const { data: session } = authClient.useSession();

    const [pkg, setPkg] = useState(null);
    const [manager, setManager] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const [date, setDate] = useState("");
    const [location, setLocation] = useState("");
    const [guests, setGuests] = useState("");
    const [phone, setPhone] = useState("");
    const [requirements, setRequirements] = useState("");

    // Calculate tomorrow's date without useEffect
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    const minDate = `${year}-${month}-${day}`;

    // Get session phone as fallback when input is empty
    const sessionPhone = String(session?.user?.phone || "")
        .replace(/\D/g, "")
        .slice(0, 11);

    const phoneValue = phone || sessionPhone;

    // Load package and reviews
    useEffect(() => {
        if (!id) return;

        let cancelled = false;

        Promise.all([
            fetch(`${API}/api/packages/${id}`).then((r) => r.json()),
            fetch(`${API}/api/reviews/package/${id}`).then((r) => r.json()),
        ])
            .then(([p, r]) => {
                if (cancelled) return;

                if (!p.success) {
                    throw new Error(p.message || "Failed to load package.");
                }

                setPkg(p.package);
                setManager(p.manager);
                setReviews(r.reviews || []);
            })
            .catch((e) => {
                if (!cancelled) {
                    setError(e.message);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Submit booking
    const book = async (e) => {
        e.preventDefault();
        setError("");

        if (!session?.user) {
            router.push("/signin");
            return;
        }

        const cleanPhone = phoneValue.trim();

        if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
            setError("Please enter a valid 11-digit Bangladesh mobile number.");
            return;
        }

        try {
            setBusy(true);

            const result = await apiFetch("/api/customer/bookings", {
                method: "POST",
                body: JSON.stringify({
                    packageId: id,
                    eventDate: date,
                    eventLocation: location,
                    guestCount: Number(guests),
                    customerPhone: cleanPhone,
                    specialRequirements: requirements,
                }),
            });

            router.push(
                `/dashboard/customer/bookings/${result.bookingId}`
            );

        } catch (e) {
            setError(e.message || "Could not submit booking.");
        } finally {
            setBusy(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-5xl p-10">
                Loading package...
            </div>
        );
    }

    if (error && !pkg) {
        return (
            <div className="mx-auto max-w-5xl p-10 text-red-700">
                {error}
            </div>
        );
    }

    if (!pkg) {
        return (
            <div className="mx-auto max-w-5xl p-10">
                Package not found.
            </div>
        );
    }

    return (
        <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
            <Link href="/packages" className="text-emerald-700">
                ← All packages
            </Link>

            {/* Package Information */}
            <div className="grid gap-8 lg:grid-cols-2">
                <div className="relative h-80 w-full overflow-hidden rounded-2xl">
                    <Image
                        src={
                            pkg.image ||
                            "https://images.unsplash.com/photo-1555244162-803834f70033?w=1000"
                        }
                        alt={pkg.packageName || "Catering package"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                    />
                </div>

                <div className="space-y-4">
                    <p className="font-semibold text-emerald-700">
                        {pkg.categoryName || pkg.category}
                    </p>

                    <h1 className="text-3xl font-bold">
                        {pkg.packageName}
                    </h1>

                    <p className="text-slate-600">
                        {pkg.description}
                    </p>

                    <p className="text-2xl font-bold">
                        ৳{Number(pkg.pricePerPerson).toLocaleString()}
                        <span className="text-base font-normal">
                            {" "}per person
                        </span>
                    </p>

                    <p>Minimum guests: {pkg.minGuestCount}</p>
                    <p>{pkg.additionalInfo}</p>

                    {manager && (
                        <div className="rounded-xl bg-slate-50 p-4">
                            <b>Catering partner</b>
                            <p>{manager.name}</p>
                            <p className="text-sm text-slate-500">
                                {manager.email}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Included Menu */}
            <section>
                <h2 className="mb-4 text-2xl font-bold">
                    Included Menu
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(pkg.menuItems || []).map((item, index) => (
                        <div
                            key={item._id || index}
                            className="overflow-hidden rounded-xl border bg-white"
                        >
                            {item.image && (
                                <div className="relative h-36 w-full">
                                    <Image
                                        src={item.image}
                                        alt={item.itemName || "Menu item"}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                </div>
                            )}

                            <div className="p-4">
                                <b>{item.itemName}</b>
                                <p className="text-sm text-slate-600">
                                    {item.description}
                                </p>
                                <small className="text-emerald-700">
                                    {item.category}
                                </small>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Booking and Reviews */}
            <section className="grid gap-8 lg:grid-cols-2">
                <form
                    onSubmit={book}
                    className="space-y-3 rounded-2xl border bg-white p-5"
                >
                    <h2 className="text-xl font-bold">
                        Book This Package
                    </h2>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <label className="block text-sm">
                        Event date
                        <input
                            required
                            type="date"
                            min={minDate}
                            className="input input-bordered mt-1 w-full"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </label>

                    <label className="block text-sm">
                        Event location
                        <input
                            required
                            className="input input-bordered mt-1 w-full"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Venue / address"
                        />
                    </label>

                    {/* Customer Phone Number */}
                    <label className="block text-sm">
                        Customer phone number

                        <input
                            required
                            type="tel"
                            inputMode="numeric"
                            maxLength={11}
                            pattern="01[3-9][0-9]{8}"
                            className="input input-bordered mt-1 w-full"
                            value={phoneValue}
                            onChange={(e) =>
                                setPhone(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 11)
                                )
                            }
                            placeholder="01XXXXXXXXX"
                        />

                        <span className="mt-1 block text-xs text-slate-500">
                            Enter your 11-digit Bangladesh mobile number.
                        </span>
                    </label>

                    <label className="block text-sm">
                        Guest count
                        <input
                            required
                            min={pkg.minGuestCount || 1}
                            type="number"
                            className="input input-bordered mt-1 w-full"
                            value={guests}
                            onChange={(e) => setGuests(e.target.value)}
                        />
                    </label>

                    <label className="block text-sm">
                        Special requirements
                        <textarea
                            className="textarea textarea-bordered mt-1 w-full"
                            value={requirements}
                            onChange={(e) => setRequirements(e.target.value)}
                        />
                    </label>

                    <p className="text-xs text-slate-500">
                        Final total will be calculated securely by the server.
                        Payment is due only after service completion.
                    </p>

                    <button
                        type="submit"
                        disabled={busy}
                        className="btn w-full bg-emerald-700 text-white"
                    >
                        {busy ? "Submitting..." : "Submit Booking Request"}
                    </button>
                </form>

                {/* Customer Reviews */}
                <div className="rounded-2xl bg-emerald-50 p-5">
                    <h2 className="text-xl font-bold">
                        Customer Reviews
                    </h2>

                    {reviews.map((review) => (
                        <div
                            key={review._id}
                            className="border-b border-emerald-100 py-3"
                        >
                            <b>
                                {review.customerName || "Customer"} ·{" "}
                                {"★".repeat(Number(review.rating) || 0)}
                            </b>

                            <p className="text-sm">{review.comment}</p>
                        </div>
                    ))}

                    {!reviews.length && (
                        <p className="mt-3 text-sm text-slate-600">
                            No reviews yet.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
