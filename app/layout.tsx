import type { Metadata } from "next";
import "./globals.css";
import AppProvider from "@/components/AppProvider";
import Sidebar from "@/components/Sidebar";
import MobileHeader from "@/components/MobileHeader";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Lumina | The Digital Sanctuary",
  description: "A premium spiritual companion for Bible study, reflection, and AI-guided insight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        <AppProvider>
          <Sidebar />
          <MobileHeader />
          <main className="lg:ml-64 p-6 pt-24 lg:pt-16 max-w-5xl mx-auto min-h-screen">
            <div className="page-transition">{children}</div>
          </main>
          <BottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
