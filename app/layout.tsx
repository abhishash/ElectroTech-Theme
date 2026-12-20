import type { Metadata } from "next";
import { Manrope } from "next/font/google";
// @ts-ignore
import "./globals.css";
import ReactQueryProviders from "./providers/react-providers";
import { Toaster } from "@/components/ui/sonner";
import ReduxProviders from "./providers/redux-provider";
import SessionProviders from "./providers/session-providers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import CartProvider from "./providers/CartProvider";
import { NetworkProvider } from "./providers/NetworkProvider";
import NetworkStatusBanner from "@/components/layout/network-status-banner";
import { BRAND_NAME } from "@/lib/constants";


const manrope = Manrope({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: BRAND_NAME,
  description: `${BRAND_NAME} E-Commerce Product`,
  icons: {
    icon: "/favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="en">
      <body
        className={`${manrope.variable} font-display antialiased bg-surface text-slate-900`}
      >
        <SessionProviders session={session}>
          <ReduxProviders>
            <ReactQueryProviders>
              <NetworkProvider>
                <CartProvider session={session}>
                  <NetworkStatusBanner />
                  <main className="min-h-[calc(100vh-522px)]">{children}</main>
                  <Toaster richColors={true} theme="light" closeButton={true} />
                </CartProvider>
              </NetworkProvider>
            </ReactQueryProviders>
          </ReduxProviders>
        </SessionProviders>
      </body>
    </html>
  );
}
