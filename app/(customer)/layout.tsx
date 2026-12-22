import { Header } from "@/components/customer/header";
import { Sidebar } from "@/components/customer/sidebar";
import { ReactNode } from "react";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <main className="fixed inset-0 z-0 mx-auto flex h-dvh w-full max-w-7xl flex-col overflow-hidden bg-slate-50 px-0 sm:px-4 lg:px-0">
      <Header />
      <div className="min-h-0 flex-1 px-2 py-3 sm:px-4 lg:px-8">
        <div className="flex h-full min-h-0 flex-col gap-4 lg:flex-row lg:gap-5">
          <div className="shrink-0 lg:w-80">
            <Sidebar />
          </div>
          <section className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain rounded-[20px] border border-primary-500/15 bg-white shadow-sm [scrollbar-gutter:stable] pb-20 lg:pb-0">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
