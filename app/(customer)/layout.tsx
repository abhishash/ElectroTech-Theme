import { Header } from "@/components/customer/header";
import { Sidebar } from "@/components/customer/sidebar";
import { ReactNode } from "react";

const CustomerLayout = ({ children }: {
    children: ReactNode
}) => {
    return (
        <main className="fixed inset-0 z-0 mx-auto h-dvh w-full max-w-7xl overflow-hidden px-4 lg:px-0">
            <Header />
            <div className="mt-32 h-[calc(100dvh-8rem)] overflow-hidden sm:mb-0 sm:mt-26 sm:h-[calc(100dvh-6rem)]">
                <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-2 pb-0 sm:px-4 sm:pb-0 lg:flex-row lg:items-start lg:overflow-hidden lg:px-8">
                    <div className="lg:w-80 lg:shrink-0">
                        <Sidebar />
                    </div>

                    <div className="min-h-0 flex-1 rounded-[16px] border border-primary-500 bg-linear-to-br from-gray-50 to-white shadow-sm lg:h-full lg:overflow-y-auto">
                        {children}
                    </div>
                </div>
            </div>
        </main>
    )
}

export default CustomerLayout;
