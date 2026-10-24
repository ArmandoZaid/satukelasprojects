import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CrmApp } from "@/components/crm/crm-app";
import "./crm.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview admin Marketing CRM", robots: { index: false, follow: false } };

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  if (process.env.MARKETING_ENABLE_ADMIN_PREVIEW !== "true") notFound();
  return <Suspense fallback={<p>Menyiapkan preview admin…</p>}><CrmApp>{children}</CrmApp></Suspense>;
}
