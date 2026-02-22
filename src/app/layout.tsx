import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Purple Flea Analytics",
  description: "Monitoring and analytics dashboard for Purple Flea services",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: "flex", margin: 0, minHeight: "100vh" }}>
        <Sidebar />
        <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
