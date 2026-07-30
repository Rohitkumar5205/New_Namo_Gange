import "./globals.css";
import { Inter } from "next/font/google";
import AppWrapper from "@/components/LayoutWrapper";
import FloatingContactWidget from "../components/FloatingContactWidget";
import SocialFixedBar from "../components/SocialFixedBar";
import logo from "@/public/logo.png";

const inter = Inter({ subsets: ["latin"] });

// RootLayout is a Server Component by default
import ToastProvider from "./providers/ToastProvider";
export const metadata = {
  title: "Namo Gange – Official Website",
  description: "Clean Ganga, Green India",
  metadataBase: new URL(process.env.NEXT_PUBLIC_CLIENT_URL || "https://panchkarmaa.in" || "https://namogange.org"),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: logo.src,
  },
  verification: {
   google: "_gFg8abrq5vOkLLUCvG9VtEikJ8t5Ml8k47bVeeL5cE", 
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter?.className}>
        <ToastProvider />
        <AppWrapper>
          {children}
          <SocialFixedBar />
          <FloatingContactWidget />
        </AppWrapper>
      </body>
    </html>
  );
}
