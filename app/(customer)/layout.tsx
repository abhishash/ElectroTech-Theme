import { Header } from "@/components/customer/header";
import { Sidebar } from "@/components/customer/sidebar";
import { ReactNode } from "react";

const CustomerLayout = ({ children }: {
    children: ReactNode
}) => {
    return (
        <main className="container mx-auto px-4 lg:px-0">
            <Header />
            <div className="mt-32 mb-6 sm:mb-0 sm:mt-26 max-h-[99vh] flex flex-col gap-4 px-2 pb-0 sm:px-4 sm:pb-0 lg:px-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <div className="lg:w-80 lg:shrink-0">
                        <Sidebar />
                    </div>

                    <div className="flex-1 rounded-[24px] border border-gray-200 bg-linear-to-br from-gray-50 to-white shadow-sm lg:overflow-y-auto">
                        {children}
                    </div>
                </div>
            </div>
        </main>
    )
}

export default CustomerLayout;