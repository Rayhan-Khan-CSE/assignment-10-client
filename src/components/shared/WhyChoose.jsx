
"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    FiShield,
    FiPackage,
    FiDollarSign,
    FiCalendar,
    FiCreditCard,
    FiArrowRight,
} from "react-icons/fi";
const benefits = [
    {
        id: 1,
        title: "Verified Catering Partners",
        description:
            "Connect with admin-approved catering managers and discover reliable catering services for your special occasions.",
        icon: FiShield,
        color: "bg-green-50",
    },
    {
        id: 2,
        title: "Flexible Catering Packages",
        description:
            "Explore different catering packages and menu options to find the right service for your event and guest requirements.",
        icon: FiPackage,
        color: "bg-orange-50",
    },
    {
        id: 3,
        title: "Transparent Pricing",
        description:
            "Know the fixed price per person before booking. Plan your event budget with clear and straightforward pricing.",
        icon: FiDollarSign,
        color: "bg-blue-50",
    },
    {
        id: 4,
        title: "Easy Booking Management",
        description:
            "Submit booking requests, manage your bookings, and track event progress from your personal dashboard.",
        icon: FiCalendar,
        color: "bg-purple-50",
    },
    {
        id: 5,
        title: "Secure Online Payments",
        description:
            "Enjoy a convenient payment experience with secure online payment processing after your catering service is completed.",
        icon: FiCreditCard,
        color: "bg-pink-50",
    },
];
const WhyChoose = () => {
    return (
        <section className="relative overflow-hidden bg-[#FAFCFA] py-16 sm:py-20 lg:py-24">
            <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#E8F0EB] opacity-70 blur-3xl" />
            <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-orange-100 opacity-50 blur-3xl" />
            <div className="container relative mx-auto px-5 sm:px-8 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-14 max-w-2xl text-center"
                >
                    <span className="inline-block rounded-full bg-[#E8F0EB] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#174B35]">
                        The CaterPro Advantage
                    </span>
                    <h2 className="mt-5 text-3xl font-extrabold leading-tight text-[#174B35] sm:text-4xl lg:text-5xl">
                        Why Choose{" "}
                        <span className="text-[#F07824]">
                            CaterPro?
                        </span>
                    </h2>
                    <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
                        We make event catering simple, convenient, and
                        stress-free. Discover why CaterPro is a smart
                        choice for planning your next special occasion.
                    </p>
                </motion.div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {benefits.map((benefit, index) => {
                        const Icon = benefit.icon;
                        return (
                            <motion.div
                                key={benefit.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.5,
                                    delay: index * 0.1,
                                }}
                                className="group rounded-2xl border border-[#E8F0EB] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#F07824]/50 hover:shadow-xl"
                            >
                                <div
                                    className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${benefit.color} text-[#174B35] transition-all duration-300 group-hover:bg-[#F07824] group-hover:text-white`}
                                >
                                    <Icon size={30} />
                                </div>
                                <h3 className="mb-3 text-xl font-bold text-[#174B35] transition-colors duration-300 group-hover:text-[#F07824]">
                                    {benefit.title}
                                </h3>
                                <p className="text-sm leading-7 text-gray-600">
                                    {benefit.description}
                                </p>
                                <div className="mt-6 h-1 w-12 rounded-full bg-[#F07824] transition-all duration-300 group-hover:w-20" />
                            </motion.div>
                        );
                    })}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-14 text-center"
                >
                    <p className="mb-5 text-base font-medium text-gray-600 sm:text-lg">
                        Your perfect event starts with the right catering partner.
                    </p>
                    <Link
                        href="/packages"
                        className="btn h-13 border-none bg-[#F07824] px-7 text-base font-bold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-1 hover:bg-[#d96316]"
                    >
                        Explore Catering Services
                        <FiArrowRight size={19} />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};
export default WhyChoose;