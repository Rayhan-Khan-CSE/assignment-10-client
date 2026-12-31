"use client";

import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <main className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold">
        Contact CaterPro
      </h1>

      <p className="mt-2 text-slate-600">
        Have a question about packages, booking or
        becoming a catering partner?
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="mt-8 space-y-4 rounded-2xl border bg-white p-6"
      >
        <input
          required
          className="input input-bordered w-full"
          placeholder="Your name"
        />

        <input
          required
          type="email"
          className="input input-bordered w-full"
          placeholder="Email address"
        />

        <input
          className="input input-bordered w-full"
          placeholder="Subject"
        />

        <textarea
          required
          className="textarea textarea-bordered min-h-36 w-full"
          placeholder="Your message"
        />

        <button className="btn bg-emerald-700 text-white">
          Send Message
        </button>

        {sent && (
          <p className="text-sm text-emerald-700">
            This contact form is a UI demo. Connect an
            email service to deliver messages.
          </p>
        )}
      </form>
    </main>
  );
}