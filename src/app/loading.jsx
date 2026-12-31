
import { FiLoader } from "react-icons/fi";

export default function Loading({
    message = "Loading, please wait...",
    fullPage = false,
}) {
    return (
        <div
            className={`flex flex-col items-center justify-center gap-3 ${
                fullPage ? "min-h-[70vh]" : "py-12"
            }`}
        >
            <FiLoader className="h-10 w-10 animate-spin text-[#174B35]" />

            <p className="text-sm font-medium text-[#174B35]">
                {message}
            </p>

            <div className="h-1 w-32 overflow-hidden rounded-full bg-[#E8F0EB]">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-[#F07824]" />
            </div>
        </div>
    );
}
