
"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    FiSearch,
    FiClipboard,
    FiCheckCircle,
    FiSmile,
    FiArrowRight,
} from "react-icons/fi";
const steps = [
    {
        number: "01",
        title: "Explore Catering Packages",
        description:
            "Browse our catering packages and discover the perfect menu for your wedding, corporate event, birthday, or special occasion.",
        icon: FiSearch,
    },
    {
        number: "02",
        title: "Submit Your Event Details",
        description:
            "Choose your preferred package and submit your event date, location, guest count, and special requirements.",
        icon: FiClipboard,
    },
    {
        number: "03",
        title: "Get Booking Confirmation",
        description:
            "Our catering manager reviews your request. Once accepted, your booking becomes confirmed and event preparation begins.",
        icon: FiCheckCircle,
    },
    {
        number: "04",
        title: "Enjoy Your Special Event",
        description:
            "Relax and enjoy your event while our catering team takes care of the service. Complete your payment after the event is finished.",
        icon: FiSmile,
    },
];
const HowItWorks = () => {
    return (
        <section className="relative overflow-hidden bg-[#FAFCFA] py-8 sm:py-12 lg:py-16">
            <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#E8F0EB] opacity-60 blur-3xl" />
            <div className="absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-orange-100 opacity-50 blur-3xl" />
            <div className="container relative mx-auto px-5 sm:px-8 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-14 max-w-2xl text-center"
                >
                    <span className="inline-block rounded-full bg-[#E8F0EB] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#174B35]">
                        Simple & Easy Process
                    </span>
                    <h2 className="mt-5 text-3xl font-extrabold leading-tight text-[#174B35] sm:text-4xl lg:text-5xl">
                        How{" "}
                        <span className="text-[#F07824]">CaterPro</span>{" "}
                        Works
                    </h2>
                    <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
                        Planning your next event has never been easier.
                        Follow four simple steps to find the perfect
                        catering service and make your special moments
                        unforgettable.
                    </p>
                </motion.div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.5,
                                    delay: index * 0.15,
                                }}
                                className="group relative rounded-2xl border border-[#E8F0EB] bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#F07824]/40 hover:shadow-xl"
                            >
                                <div className="mb-6 flex items-center justify-between">
                                    <span className="text-3xl font-extrabold text-[#F07824]/30">
                                        {step.number}
                                    </span>
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F0EB] text-[#174B35] transition-all duration-300 group-hover:bg-[#F07824] group-hover:text-white">
                                        <Icon size={27} />
                                    </div>
                                </div>
                                <h3 className="mb-3 text-xl font-bold leading-snug text-[#174B35]">
                                    {step.title}
                                </h3>
                                <p className="text-sm leading-7 text-gray-600">
                                    {step.description}
                                </p>
                                <div className="mt-6 h-1 w-12 rounded-full bg-[#F07824] transition-all duration-300 group-hover:w-20" />
                            </motion.div>
                        );
                    })}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-14 text-center"
                >
                    <p className="mb-5 text-base font-medium text-gray-600 sm:text-lg">
                        Ready to make your next event unforgettable?
                    </p>
                    <Link
                        href="/packages"
                        className="btn h-13 border-none bg-[#F07824] px-7 text-base font-bold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-1 hover:bg-[#d96316]"
                    >
                        Explore Catering Packages
                        <FiArrowRight size={19} />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};
export default HowItWorks;