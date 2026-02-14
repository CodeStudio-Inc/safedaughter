import type { Metadata } from "next";
import { Fraunces, Geist_Mono, Sora } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Providers } from "@/app/providers";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Safe Daughter Initiative",
  description:
    "Education, mentorship, safety reporting, and community support for girls and families rooted in Ethiopia and expanding across Africa.",
  metadataBase: new URL("https://safedaughter.org"),
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      am: "/",
      om: "/",
      ti: "/",
      so: "/",
    },
  },
  icons: {
    icon: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
    apple: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
  },
  openGraph: {
    title: "Safe Daughter Initiative",
    description:
      "Education, mentorship, safety reporting, and community support for girls and families rooted in Ethiopia and expanding across Africa.",
    url: "/",
    siteName: "Safe Daughter Initiative",
    images: [
      {
        url: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
        width: 1200,
        height: 630,
        alt: "Safe Daughter Initiative logo",
      },
    ],
    locale: "en",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Safe Daughter Initiative",
    description:
      "Education, mentorship, safety reporting, and community support for girls and families rooted in Ethiopia and expanding across Africa.",
    images: ["https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png"],
  },
  applicationName: "Safe Daughter Initiative",
  keywords: [
    "Safe Daughter Initiative",
    "safety reporting",
    "mentorship",
    "girls education",
    "community support",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Safe Daughter Initiative",
      url: "https://safedaughter.org",
      logo: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Safe Daughter Initiative",
      url: "https://safedaughter.org",
    },
  ];

  return (
    <html lang="en">
      <body
        className={`${sora.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Providers>
          <div className="min-h-screen">
            <SiteHeader />
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
              {children}
            </main>
            <SiteFooter />
            <WhatsAppButton />
          </div>
        </Providers>
      </body>
    </html>
  );
}
