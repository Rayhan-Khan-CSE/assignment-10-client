import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <p className="font-semibold text-emerald-700">
        ABOUT CATERPRO
      </p>

      <h1 className="mt-3 text-4xl font-bold">
        Making event catering simple and transparent.
      </h1>

      <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
        CaterPro connects customers with catering
        professionals through one organized platform.
        Explore clear per-person package pricing, review
        included menus, request a booking, track event
        progress and pay securely after the service is
        completed.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            t: "Transparent packages",
            d: "Understand the price and menu before booking.",
          },
          {
            t: "Organized events",
            d: "Track requests from confirmation to completion.",
          },
          {
            t: "Secure payments",
            d: "Pay the full amount after service completion.",
          },
        ].map((x) => (
          <article
            key={x.t}
            className="rounded-2xl border bg-white p-5"
          >
            <h2 className="font-bold">
              {x.t}
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              {x.d}
            </p>
          </article>
        ))}
      </div>

      <Link
        href="/packages"
        className="btn mt-8 bg-emerald-700 text-white"
      >
        Explore Packages
      </Link>
    </main>
  );
}