import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CATEGORIES } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { CategoryResponse } from "@/lib/types";
import { WebsiteConfigResponse } from "@/lib/types";
import { WEB_NAME } from "@/lib/constants";
export const metadata: Metadata = {
  title: "Heaven Kart - Your One-Stop Online Shopping Destination",
  description:
    "Shop the latest fashion, electronics, home essentials, beauty products, and more at Heaven Kart. Enjoy great deals, secure payments, and fast delivery.",
  icons: {
    icon: "/favicon.png",
  },

};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const categoryResponse = await fetchHandler<CategoryResponse>({
    ...CATEGORIES as {
      endpoint: string,
      method: methods,
    }
  });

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
      <Header categories={categoryResponse?.data} websiteConfig={websiteConfig} />
      <div className="container mx-auto px-4 lg:px-12 py-2 sm:py-4" >
        {children}
      </div>
      <Footer websiteConfig={websiteConfig} />
    </div>
  );
}
