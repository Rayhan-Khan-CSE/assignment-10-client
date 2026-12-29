
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserDetails from "./UserDetails";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const navLinks = [
        { name: "Home", href: "/" },
        { name: "Catering Services", href: "/packages" },
        { name: "About Us", href: "/about" },
        { name: "Contact", href: "/contact" },
    ];

    const isActive = (href) => {
        if (href === "/") {
            return pathname === "/";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-[#E8F0EB] bg-white shadow-sm">

            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

                {/* Logo */}
                <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="flex shrink-0 items-center gap-2.5"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#174B35] text-xl font-bold text-white shadow-sm sm:h-12 sm:w-12">
                        C
                    </div>

                    <div className="flex flex-col">
                        <span className="text-xl font-extrabold leading-tight tracking-tight text-[#174B35] sm:text-2xl">
                            Cater<span className="text-[#F07824]">Pro</span>
                        </span>

                        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[1.5px] text-gray-500 sm:text-[10px]">
                            Catering Made Easy
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-7 lg:flex">

                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`relative py-2 text-sm font-semibold transition-colors duration-200 hover:text-[#F07824]
                                ${
                                    isActive(link.href)
                                        ? "text-[#174B35]"
                                        : "text-gray-600"
                                }
                            `}
                        >
                            {link.name}

                            {isActive(link.href) && (
                                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#F07824]" />
                            )}
                        </Link>
                    ))}

                </div>

                {/* Desktop User Details */}
                <div className="hidden lg:block">
                    <UserDetails />
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="btn btn-ghost btn-square text-[#174B35] lg:hidden"
                    aria-label="Toggle navigation menu"
                    aria-expanded={isOpen}
                >
                    {isOpen ? (
                        <span className="text-2xl">✕</span>
                    ) : (
                        <span className="text-2xl">☰</span>
                    )}
                </button>

            </div>

            {/* Mobile Navigation */}
            {isOpen && (
                <div className="border-t border-[#E8F0EB] bg-white px-5 py-5 shadow-lg lg:hidden">

                    <div className="flex flex-col gap-2">

                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className={`rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200
                                    ${
                                        isActive(link.href)
                                            ? "bg-[#E8F0EB] text-[#174B35]"
                                            : "text-gray-600 hover:bg-[#E8F0EB] hover:text-[#174B35]"
                                    }
                                `}
                            >
                                {link.name}
                            </Link>
                        ))}

                        {/* Mobile Authentication */}
                        <div className="mt-3 border-t border-[#E8F0EB] pt-4">
                            <UserDetails />
                        </div>

                    </div>

                </div>
            )}

        </nav>
    );
};

export default Navbar;
