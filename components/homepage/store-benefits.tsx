import { CreditCard, Headset, ShieldCheck, Truck } from "lucide-react";

const benefits = [
    {
        title: "Free Delivery",
        description: "On orders above ₹499",
        Icon: Truck,
    },
    {
        title: "Quality Assured",
        description: "100% fresh products",
        Icon: ShieldCheck,
    },
    {
        title: "Secure Payments",
        description: "Multiple payment options",
        Icon: CreditCard,
    },
    {
        title: "24×7 Support",
        description: "We're here to help",
        Icon: Headset,
    },
];

export function StoreBenefits() {
    return (
        <section
            aria-label="Shopping benefits"
            className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-green-50/80 px-4 py-4 sm:my-6 sm:grid-cols-4 sm:gap-4 sm:px-6"
        >
            {benefits.map(({ title, description, Icon }) => (
                <div key={title} className="flex items-center gap-2 sm:justify-center sm:gap-3">
                    <Icon
                        aria-hidden="true"
                        className="size-7 shrink-0 text-primary/90 sm:size-8"
                        strokeWidth={2}
                    />
                    <div className="min-w-0">
                        <h2 className="text-xs font-bold leading-tight text-primary sm:text-sm">
                            {title}
                        </h2>
                        <p className="mt-0.5 text-[10px] leading-tight text-gray-700 sm:text-xs">
                            {description}
                        </p>
                    </div>
                </div>
            ))}
        </section>
    );
}