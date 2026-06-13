"use client";
import { SessionProvider } from "next-auth/react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="dashboard-layout">
        <Sidebar />
        <div className="main-content">
          <Topbar />
          <main className="page-content animate-fade-in">
            {children}
          </main>
        </div>
      </div>
    </SessionProvider>
  );
}
