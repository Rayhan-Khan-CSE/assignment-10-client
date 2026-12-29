
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
const SignInPage = () => {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };
    const handleLogin = async (e) => {
        e.preventDefault();
        if (loading || googleLoading) return;
        const { email, password } = formData;
        if (!email.trim() || !password) {
            toast.error("Please enter your email and password.");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }
        try {
            setLoading(true);
            const { error } = await authClient.signIn.email({
                email: email.trim().toLowerCase(),
                password,
                callbackURL: "/",
            });
            if (error) {
                toast.error(
                    error.message || "Invalid email or password."
                );
                return;
            }
            toast.success("Login successful! Welcome to CaterPro.");
            router.push("/");
            router.refresh();
        } catch (error) {
            console.error("Login error:", error);
            toast.error(
                error.message || "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };
    const handleGoogleLogin = async () => {
        if (loading || googleLoading) return;
        try {
            setGoogleLoading(true);
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
            });
            if (error) {
                toast.error(
                    error.message || "Google login failed."
                );
                setGoogleLoading(false);
            }
        } catch (error) {
            console.error("Google login error:", error);
            toast.error("Unable to login with Google.");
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
                                WELCOME BACK
                            </span>
                            <h2 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl">
                                Your Special Events,
                                <span className="block text-[#F07824]">
                                    Our Perfect Catering!
                                </span>
                            </h2>
                            <p className="mt-5 max-w-md text-sm leading-7 text-green-100 sm:text-base">
                                Sign in to your CaterPro account and
                                continue planning unforgettable events.
                                Discover quality catering services and
                                manage all your bookings in one place.
                            </p>
                        </div>
                        <div className="mt-10 space-y-5">
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Explore professional catering packages
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Track your event bookings easily
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F07824]">
                                    ✓
                                </span>
                                <p className="text-sm font-medium text-green-50">
                                    Enjoy a seamless catering experience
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
                                Welcome Back
                            </p>
                            <h2 className="mt-2 text-3xl font-bold text-[#174B35] sm:text-4xl">
                                Sign In
                            </h2>
                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Enter your account details to access
                                your CaterPro dashboard.
                            </p>
                        </div>
                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Email Address
                                    <span className="text-red-500"> *</span>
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
                                    Password
                                    <span className="text-red-500"> *</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        required
                                        autoComplete="current-password"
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
                            </div>
                            <button
                                type="submit"
                                disabled={loading || googleLoading}
                                className="btn h-12 min-h-12 w-full rounded-xl border-none bg-[#F07824] text-base font-bold text-white shadow-md transition-all hover:bg-[#174B35] disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <span className="loading loading-spinner loading-sm"></span>
                                        Signing In...
                                    </>
                                ) : (
                                    "Sign In"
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
                            onClick={handleGoogleLogin}
                            disabled={loading || googleLoading}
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
                                    Continue with Google
                                </>
                            )}
                        </button>
                        <p className="mt-8 text-center text-sm text-gray-600">
                            Dont have an account?{" "}
                            <Link
                                href="/signup"
                                className="font-bold text-[#174B35] transition hover:text-[#F07824]"
                            >
                                Create Account
                            </Link>
                        </p>
                        <p className="mt-5 text-center text-xs leading-5 text-gray-400">
                            Securely access your CaterPro account
                            and manage your catering experience.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default SignInPage;