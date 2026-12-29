
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import Image from "next/image";
const SignUpPage = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        image: "",
    });
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };
    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Only image files are allowed!");
            e.target.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB!");
            e.target.value = "";
            return;
        }
        const previewUrl = URL.createObjectURL(file);
        setSelectedImage(file);
        setImagePreview(previewUrl);
        setFormData((prev) => ({
            ...prev,
            image: "",
        }));
    };
    const uploadImage = async () => {
        if (!selectedImage) {
            return formData.image;
        }
        try {
            setUploading(true);
            const uploadFormData = new FormData();
            uploadFormData.append("image", selectedImage);
            const response = await fetch("/api/upload-image", {
                method: "POST",
                body: uploadFormData,
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Image upload failed!");
            }
            return result.imageUrl;
        } catch (error) {
            console.error("Image upload error:", error);
            throw error;
        } finally {
            setUploading(false);
        }
    };
    const handleRegister = async (e) => {
        e.preventDefault();
        if (loading || uploading) return;
        const { name, email, password } = formData;
        if (!name.trim() || !email.trim() || !password) {
            toast.error("Please fill in all required fields.");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long.");
            return;
        }
        if (!/[A-Z]/.test(password)) {
            toast.error("Password must contain at least one uppercase letter.");
            return;
        }
        if (!/[a-z]/.test(password)) {
            toast.error("Password must contain at least one lowercase letter.");
            return;
        }
        if (!/[0-9]/.test(password)) {
            toast.error("Password must contain at least one number.");
            return;
        }
        try {
            setLoading(true);
            let imageUrl = formData.image;
            if (selectedImage) {
                imageUrl = await uploadImage();
            }
            const { error } = await authClient.signUp.email({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                image: imageUrl || undefined,
                callbackURL: "/",
            });
            if (error) {
                toast.error(
                    error.message || "Registration failed. Please try again."
                );
                return;
            }
            toast.success("Account created successfully! Welcome to CaterPro.");
            router.push("/signin");
        } catch (error) {
            console.error("Registration error:", error);
            toast.error(
                error.message || "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };
    const handleGoogleSignUp = async () => {
        if (googleLoading || loading) return;
        try {
            setGoogleLoading(true);
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
            });
            if (error) {
                toast.error(
                    error.message || "Google registration failed."
                );
                setGoogleLoading(false);
            }
        } catch (error) {
            console.error("Google signup error:", error);
            toast.error("Unable to register with Google.");
            setGoogleLoading(false);
        }
    };
    return (
        <div className="min-h-screen bg-[#FAFCFA] px-4 py-12 sm:px-6 lg:py-16">
            <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#E8F0EB] bg-white shadow-xl lg:grid-cols-2">
                <div className="relative flex flex-col justify-center overflow-hidden bg-[#174B35] px-7 py-12 text-white sm:px-12 lg:px-14">
                    <div className="relative z-10">
                        <Link href="/" className="inline-block">
                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Cater<span className="text-[#F07824]">Pro</span>
                            </h1>
                        </Link>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[3px] text-green-100">
                            Catering Made Easy
                        </p>
                        <div className="mt-12">
                            <span className="inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-[#F9B77F]">
                                WELCOME TO CATERPRO
                            </span>
                            <h2 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl">
                                Make Every Event
                                <span className="block text-[#F07824]">
                                    Unforgettable!
                                </span>
                            </h2>
                            <p className="mt-5 max-w-md text-sm leading-7 text-green-100 sm:text-base">
                                Join CaterPro and discover professional
                                catering services for your special moments.
                                Find the perfect package and make your
                                event memorable with us.
                            </p>
                        </div>
                        <div className="mt-10 space-y-5">
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Discover quality catering packages
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Book catering services easily
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Manage your event bookings
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full border-35 border-white/5" />
                    <div className="absolute -right-12 top-10 h-40 w-40 rounded-full bg-[#F07824]/10 blur-2xl" />
                </div>
                <div className="px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
                    <div className="mx-auto max-w-md">
                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-wider text-[#F07824]">
                                Create Account
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#174B35] sm:text-4xl">
                                Join CaterPro
                            </h2>
                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Create your account and start planning
                                your perfect event.
                            </p>
                        </div>
                        <form onSubmit={handleRegister} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                    maxLength={100}
                                    autoComplete="name"
                                    className="input h-12 w-full rounded-xl border border-[#E8F0EB] bg-[#FAFCFA] text-gray-800 placeholder:text-gray-400 focus:border-[#174B35] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email address"
                                    required
                                    autoComplete="email"
                                    className="input h-12 w-full rounded-xl border border-[#E8F0EB] bg-[#FAFCFA] text-gray-800 placeholder:text-gray-400 focus:border-[#174B35] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a strong password"
                                        required
                                        autoComplete="new-password"
                                        className="input h-12 w-full rounded-xl border border-[#E8F0EB] bg-[#FAFCFA] pr-20 text-gray-800 placeholder:text-gray-400 focus:border-[#174B35] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#174B35] hover:text-[#F07824]"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs leading-5 text-gray-500">
                                    Minimum 8 characters with uppercase,
                                    lowercase and a number.
                                </p>
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Profile Image
                                    <span className="ml-2 text-xs font-normal text-gray-400">
                                        (Optional)
                                    </span>
                                </label>
                                <div className="rounded-xl border border-dashed border-[#174B35]/30 bg-[#FAFCFA] p-4">
                                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E8F0EB] bg-[#E8F0EB]">
                                            {imagePreview ? (
                                                <Image
                                                    src={imagePreview}
                                                    alt="Profile preview"
                                                    width={80}
                                                    height={80}
                                                    unoptimized
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-3xl text-[#174B35]">
                                                    +
                                                </span>
                                            )}
                                        </div>
                                        <div className="w-full text-center sm:text-left">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="file-input file-input-bordered file-input-sm w-full max-w-full border-[#E8F0EB] bg-white text-xs text-gray-600"
                                            />
                                            <p className="mt-2 text-xs text-gray-500">
                                                JPG, PNG or WEBP. Maximum size 5 MB.
                                            </p>
                                            {selectedImage && (
                                                <p className="mt-1 break-all text-xs font-medium text-[#174B35]">
                                                    Selected: {selectedImage.name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#E8F0EB] bg-[#E8F0EB]/60 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-[#174B35]">
                                            Account Role
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Your account starts as a Customer.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-[#174B35] px-4 py-2 text-xs font-bold text-white">
                                        Customer
                                    </span>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading || googleLoading || uploading}
                                className="btn h-12 min-h-12 w-full rounded-xl border-none bg-[#F07824] text-base font-bold text-white shadow-md transition-all hover:bg-[#174B35] disabled:opacity-60"
                            >
                                {loading || uploading ? (
                                    <>
                                        <span className="loading loading-spinner loading-sm"></span>
                                        {uploading ? "Uploading Image..." : "Creating Account..."}
                                    </>
                                ) : (
                                    "Create Account"
                                )}
                            </button>
                        </form>
                        <div className="my-6 flex items-center gap-4">
                            <div className="h-px flex-1 bg-[#E8F0EB]" />
                            <span className="text-xs font-medium text-gray-400">
                                OR CONTINUE WITH
                            </span>
                            <div className="h-px flex-1 bg-[#E8F0EB]" />
                        </div>
                        <button
                            type="button"
                            onClick={handleGoogleSignUp}
                            disabled={loading || googleLoading || uploading}
                            className="btn h-12 min-h-12 w-full rounded-xl border border-[#E8F0EB] bg-white text-sm font-semibold text-gray-700 shadow-sm hover:border-[#174B35] hover:bg-[#FAFCFA] disabled:opacity-60"
                        >
                            {googleLoading ? (
                                <>
                                    <span className="loading loading-spinner loading-sm"></span>
                                    Connecting to Google...
                                </>
                            ) : (
                                <>
                                    <span className="text-lg font-bold text-[#4285F4]">
                                        G
                                    </span>
                                    Sign Up with Google
                                </>
                            )}
                        </button>
                        <p className="mt-8 text-center text-sm text-gray-600">
                            Already have an account?{" "}
                            <Link
                                href="/signin"
                                className="font-bold text-[#174B35] transition hover:text-[#F07824]"
                            >
                                Login Here
                            </Link>
                        </p>
                        <p className="mt-5 text-center text-xs leading-5 text-gray-400">
                            By creating an account, you agree to use
                            CaterPro responsibly and provide accurate
                            information.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default SignUpPage;
