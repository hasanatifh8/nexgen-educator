import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import AdPixel from "@/components/AdPixel";
import JsonLd from "@/components/JsonLd";
import { ORG, SITE_URL } from "@/lib/organization";
import { organizationLd, websiteLd } from "@/lib/structuredData";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const DESCRIPTION =
  "AI courses and certification in India for teachers and students: teacher training on AI, assessment and classroom practice, plus courses for school students (Classes 6–12) and college students — each with an online exam and a verifiable certificate.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "NextGen Educator — AI Courses & Certification for Teachers and Students in India", template: "%s | NextGen Educator" },
  description: DESCRIPTION,
  applicationName: ORG.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: ORG.name,
    locale: "en_IN",
    url: "/",
    title: "NextGen Educator — Learn AI the right way, whether you teach, study or build",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "NextGen Educator — Learn AI the right way, whether you teach, study or build", description: DESCRIPTION },
  // Add these in Vercel → Settings → Environment Variables once you register the site with Google / Bing.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    other: {
      // Business profile ownership check (public token, safe to keep in code).
      "business-profile-verification": "Lg4czK6-Z8vlphQobSXXdLOOgo3hmtUx2qF72jF_auI",
      ...(process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {}),
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${poppins.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd data={[organizationLd(), websiteLd()]} />
        {children}
        <Suspense fallback={null}>
          <AdPixel />
        </Suspense>
      </body>
    </html>
  );
}
