
"use client";
import Link from "next/link";
const Footer = () => {
  return (
    <footer className="bg-[#174B35] text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="inline-block">
              <h2 className="text-3xl font-bold tracking-tight">
                Cater<span className="text-[#F07824]">Pro</span>
              </h2>
            </Link>
            <p className="text-sm text-green-100 leading-7 mt-4 max-w-xs">
              Making every event memorable with delicious food,
              professional catering services, and hassle-free
              booking experiences.
            </p>
            <p className="text-sm text-green-100 mt-4">
              Your Event, Our Passion!
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm text-green-100">
              <li>
                <Link href="/" className="hover:text-[#F07824] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-[#F07824] transition">
                  Catering Services
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-[#F07824] transition">
                  Browse Packages
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F07824] transition">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#F07824] transition">
                  Register
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-5">
              Important Pages
            </h3>
            <ul className="space-y-3 text-sm text-green-100">
              <li>
                <Link href="/about" className="hover:text-[#F07824] transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F07824] transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-[#F07824] transition">
                  Our Services
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-5">
              Get In Touch
            </h3>
            <ul className="space-y-4 text-sm text-green-100">
              <li>
                <p className="text-white font-medium">Email</p>
                <a
                  href="mailto:info@caterpro.com"
                  className="hover:text-[#F07824] transition"
                >
                  info@caterpro.com
                </a>
              </li>
              <li>
                <p className="text-white font-medium">Phone</p>
                <a
                  href="tel:+8801700000000"
                  className="hover:text-[#F07824] transition"
                >
                  +880 1700-000000
                </a>
              </li>
              <li>
                <p className="text-white font-medium">Location</p>
                <p>Dhaka, Bangladesh</p>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/20 pt-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h3 className="text-xl font-semibold">
                Subscribe to Our Newsletter
              </h3>
              <p className="text-sm text-green-100 mt-2">
                Get updates about our catering services and special offers.
              </p>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row gap-3 w-full lg:max-w-md"
            >
              <input
                type="email"
                placeholder="Enter your email address"
                className="input bg-white text-gray-800 border-none w-full focus:outline-none"
                aria-label="Email address"
              />
              <button
                type="submit"
                className="btn bg-[#F07824] hover:bg-orange-600 text-white border-none px-6"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <p className="text-sm text-green-100">
            Follow us on social media
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F07824] flex items-center justify-center font-bold transition"
            >
              f
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F07824] flex items-center justify-center font-bold transition"
            >
              IG
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F07824] flex items-center justify-center font-bold transition"
            >
              X
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F07824] flex items-center justify-center font-bold transition"
            >
              in
            </a>
          </div>
        </div>
        <div className="border-t border-white/20 mt-8 pt-6 text-center">
          <p className="text-sm text-green-100">
            © 2026 CaterPro. All Rights Reserved.
          </p>
          <p className="text-xs text-green-200 mt-2">
            Designed to make your special moments unforgettable.
          </p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
