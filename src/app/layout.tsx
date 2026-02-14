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
    "Education, mentorship, safety reporting, and community support for girls and families.",
  icons: {
    icon: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
    apple: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
  },
  openGraph: {
    title: "Safe Daughter Initiative",
    description:
      "Education, mentorship, safety reporting, and community support for girls and families.",
    images: [
      {
        url: "https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png",
        width: 1200,
        height: 630,
        alt: "Safe Daughter Initiative logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Safe Daughter Initiative",
    description:
      "Education, mentorship, safety reporting, and community support for girls and families.",
    images: ["https://res.cloudinary.com/dwa3soopc/image/upload/v1771102399/safedaughter/356fe4e2-1_wbxeil.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${sora.variable} ${fraunces.variable} ${geistMono.variable} antialiased`}
      >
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
