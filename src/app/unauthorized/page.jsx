import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center">
      <p className="text-6xl font-black text-emerald-800">
        403
      </p>

      <h1 className="mt-4 text-2xl font-bold">
        Access denied
      </h1>

      <p className="mt-2 max-w-md text-slate-600">
        You do not have permission to open this page.
        Sign in with an authorized account or return home.
      </p>

      <Link
        href="/"
        className="btn mt-6 bg-emerald-800 text-white"
      >
        Back to Home
      </Link>
    </main>
  );
}