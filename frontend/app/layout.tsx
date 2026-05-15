import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Stellar Milestone Escrow",
  description:
    "Open-source milestone-based escrow on Stellar/Soroban. Lock funds, define milestones, release payment as work gets done.",
  keywords: ["Stellar", "Soroban", "escrow", "milestones", "smart contracts", "blockchain"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="flex flex-col min-h-screen bg-space-900">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#141E35",
              color: "#E2E8F0",
              border: "1px solid #1E2E4A",
              borderRadius: "12px",
              fontSize: "14px",
              fontFamily: "DM Sans, sans-serif",
            },
            success: {
              iconTheme: { primary: "#10B981", secondary: "#0F1629" },
            },
            error: {
              iconTheme: { primary: "#F43F5E", secondary: "#0F1629" },
            },
          }}
        />
      </body>
    </html>
  );
}
