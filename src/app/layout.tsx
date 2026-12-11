import type { Metadata } from "next";
import "./globals.css";
import "./readability.css";
import "./glass-refresh.css";
import "./upgrade.css";
import "./dark.css";
import "./welcome.css";
import Navbar from "@/components/shared/Navbar";
import MobileBottomNav from "@/components/shared/MobileBottomNav";
import Footer from "@/components/shared/Footer";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  metadataBase: new URL("https://rentnest-frontend-re44.vercel.app"),
  title: {
    default: "RentNest | Rental Property Marketplace",
    template: "%s | RentNest",
  },
  description:
    "Discover verified rental apartments, family flats, and commercial spaces in Dhaka with transparent pricing and direct landlord contact.",
  openGraph: {
    siteName: "RentNest",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.classList.toggle('dark',localStorage.getItem('rentnest-theme')==='dark')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col text-slate-900 pb-16 md:pb-0">
        <Navbar />
        <main className="grow pt-20">{children}</main>
        <Footer />
        <MobileBottomNav />
        <Toaster position="top-center" reverseOrder={false} />
      </body>
    </html>
  );
}
