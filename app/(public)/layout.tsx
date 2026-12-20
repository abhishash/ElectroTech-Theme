import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { WebsiteConfigResponse } from "@/lib/types";
import { BRAND_NAME, WEB_NAME } from "@/lib/constants";
export const metadata: Metadata = {
  title: `${BRAND_NAME} - Your One-Stop Online Shopping Destination`,
  description:
    `Shop the latest fashion, electronics, home essentials, and more at ${BRAND_NAME}. Enjoy great deals, secure payments, and fast delivery.`,
  icons: {
    icon: "/favicon.png",
  },

};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  let websiteConfig: WebsiteConfigResponse["data"] | null = null;

  try {
    const response = await fetchHandler<WebsiteConfigResponse>({
      ...(WEB_NAME as {
        endpoint: string;
        method: methods;
      }),
    });

    if (response?.status) {
      websiteConfig = response.data;
    }
  } catch (error) {
    console.error("Website configuration API error:", error);
  }


  return (
    <div >
      <Header websiteConfig={websiteConfig} />
      <div className="container mx-auto px-4 pt-16 pb-24 lg:px-12 sm:py-8 md:pt-8 md:pb-8" >
        {children}
      </div>
      <Footer websiteConfig={websiteConfig} />
    </div>
  );
}
