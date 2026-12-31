
import Link from "next/link";
import { FiCoffee, FiHome, FiArrowLeft } from "react-icons/fi";

export default function NotFound() {
    return (
        <div className="flex min-h-[80vh] flex-col items-center justify-center bg-[#FAFCFA] px-4 py-10 text-center">

            {/* Icon */}
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E8F0EB]">
                <FiCoffee className="h-11 w-11 text-[#174B35]" />
            </div>

            {/* 404 */}
            <h1 className="text-6xl font-extrabold text-[#174B35] sm:text-7xl">
                404
            </h1>

            <h2 className="mt-4 text-2xl font-bold text-[#174B35] sm:text-3xl">
                Page Not Found!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
                Sorry! The page you are looking for does not exist
                or may have been moved. Lets get you back to CaterPro.
            </p>

            {/* Back to Home */}
            <Link
                href="/"
                className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#174B35] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#103A29]"
            >
                <FiHome size={18} />
                Back to Home
            </Link>

            {/* Return Link */}
            <Link
                href="/"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#F07824] transition hover:text-[#174B35]"
            >
                <FiArrowLeft size={16} />
                Return to CaterPro
            </Link>

        </div>
    );
}
