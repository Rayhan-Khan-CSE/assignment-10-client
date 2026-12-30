
"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    FiHeart,
    FiBriefcase,
    FiGift,
    FiSun,
    FiUsers,
    FiArrowRight,
} from "react-icons/fi";
const categories = [
    {
        id: 1,
        title: "Wedding Catering",
        description:
            "Make your special day unforgettable with delicious food and elegant catering services.",
        icon: FiHeart,
        color: "bg-pink-50",
    },
    {
        id: 2,
        title: "Corporate Catering",
        description:
            "Professional catering solutions for business meetings, conferences, and office events.",
        icon: FiBriefcase,
        color: "bg-blue-50",
    },
    {
        id: 3,
        title: "Birthday Party Catering",
        description:
            "Celebrate birthdays with tasty menus, delightful treats, and memorable experiences.",
        icon: FiGift,
        color: "bg-orange-50",
    },
    {
        id: 4,
        title: "Outdoor Event Catering",
        description:
            "Enjoy fresh and delicious catering for outdoor parties, picnics, and special gatherings.",
        icon: FiSun,
        color: "bg-green-50",
    },
    {
        id: 5,
        title: "Family Gathering Catering",
        description:
            "Bring everyone together with wonderful food for family celebrations and reunions.",
        icon: FiUsers,
        color: "bg-purple-50",
    },
];
const PopularCategories = () => {
    return (
        <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
            <div className="absolute -right-32 top-10 h-72 w-72 rounded-full bg-[#E8F0EB] opacity-60 blur-3xl" />
            <div className="container relative mx-auto px-5 sm:px-8 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-12 max-w-2xl text-center"
                >
                    <span className="inline-block rounded-full bg-[#E8F0EB] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#174B35]">
                        Find Your Perfect Event Service
                    </span>
                    <h2 className="mt-5 text-3xl font-extrabold leading-tight text-[#174B35] sm:text-4xl lg:text-5xl">
                        Popular Catering{" "}
                        <span className="text-[#F07824]">
                            Categories
                        </span>
                    </h2>
                    <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
                        Whatever the occasion, CaterPro helps you find
                        the right catering service. Explore our popular
                        categories and plan your event with confidence.
                    </p>
                </motion.div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category, index) => {
                        const Icon = category.icon;
                        return (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.5,
                                    delay: index * 0.1,
                                }}
                                className="group"
                            >
                                <Link
                                    href={`/packages?category=${encodeURIComponent(category.title)}`}
                                    className="flex h-full flex-col rounded-2xl border border-[#E8F0EB] bg-[#FAFCFA] p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#F07824]/50 hover:bg-white hover:shadow-xl"
                                >
                                    <div
                                        className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${category.color} text-[#174B35] transition-all duration-300 group-hover:bg-[#F07824] group-hover:text-white`}
                                    >
                                        <Icon size={30} />
                                    </div>
                                    <h3 className="mb-3 text-xl font-bold text-[#174B35] transition-colors group-hover:text-[#F07824]">
                                        {category.title}
                                    </h3>
                                    <p className="flex-1 text-sm leading-7 text-gray-600">
                                        {category.description}
                                    </p>
                                    <div className="mt-6 flex items-center gap-2 text-sm font-bold text-[#F07824]">
                                        Explore Packages
                                        <FiArrowRight
                                            className="transition-transform duration-300 group-hover:translate-x-2"
                                            size={18}
                                        />
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-12 text-center"
                >
                    <Link
                        href="/packages"
                        className="btn h-13 border-none bg-[#F07824] px-7 text-base font-bold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-1 hover:bg-[#d96316]"
                    >
                        View All Catering Packages
                        <FiArrowRight size={19} />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};
export default PopularCategories;