
"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiCheckCircle, FiUsers } from "react-icons/fi";
const HeroSection = () => {
    return (
        <section className="relative overflow-hidden bg-[#FAFCFA]">
            <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#E8F0EB] blur-3xl opacity-70" />
            <div className="container relative mx-auto px-5 py-14 sm:px-8 md:py-20 lg:px-12 lg:py-24">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="order-2 lg:order-1"
                    >
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8F0EB] bg-[#E8F0EB] px-4 py-2">
                            <span className="h-2 w-2 rounded-full bg-[#F07824]" />
                            <span className="text-xs font-bold uppercase tracking-wider text-[#174B35] sm:text-sm">
                                Your Trusted Catering Partner
                            </span>
                        </div>
                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#174B35] sm:text-5xl md:text-6xl lg:text-[58px]">
                            Make Every Event
                            <span className="block text-[#F07824]">
                                Deliciously Special
                            </span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
                            Discover exceptional catering services for every
                            occasion. From weddings and corporate events to
                            private celebrations, CaterPro connects you with
                            trusted catering professionals to make your
                            special moments unforgettable.
                        </p>
                        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                            <Link
                                href="/packages"
                                className="btn h-13 border-none bg-[#F07824] px-7 text-base font-bold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-1 hover:bg-[#d96316]"
                            >
                                Explore Catering Services
                                <FiArrowRight size={19} />
                            </Link>
                            <Link
                                href="/register"
                                className="btn h-13 border-2 border-[#174B35] bg-transparent px-7 text-base font-bold text-[#174B35] transition-all duration-300 hover:-translate-y-1 hover:border-[#174B35] hover:bg-[#174B35] hover:text-white"
                            >
                                Become a Partner
                            </Link>
                        </div>
                        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4">
                            <div className="flex items-center gap-2">
                                <FiCheckCircle className="text-[#F07824]" size={20} />
                                <span className="text-sm font-semibold text-gray-600">
                                    Trusted Catering
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <FiUsers className="text-[#F07824]" size={20} />
                                <span className="text-sm font-semibold text-gray-600">
                                    Events Made Easy
                                </span>
                            </div>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, x: 40 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ duration: 0.9 }}
                        className="relative order-1 mx-auto w-full max-w-xl lg:order-2"
                    >
                        <div className="relative h-75 overflow-hidden rounded-3xl shadow-2xl sm:h-100 md:h-115 lg:h-125">
                            <Image
                                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=85"
                                alt="Elegant catering and event dining setup"
                                fill
                                priority
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 50vw"
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-[#174B35]/50 via-transparent to-transparent" />
                        </div>
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute -bottom-6 left-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:-left-6 sm:p-5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F0EB] text-[#174B35]">
                                    <FiUsers size={25} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[#174B35]">
                                        Every Event Matters
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Quality service, memorable moments
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                        <div className="absolute -right-3 -top-4 -z-10 h-24 w-24 rounded-full bg-[#F07824]/20 sm:-right-5 sm:-top-5 sm:h-32 sm:w-32" />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
export default HeroSection;