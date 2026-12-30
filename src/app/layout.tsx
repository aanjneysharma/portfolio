import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aanjneysharma.vercel.app"),
  title: `${profile.name} — BTech CSE Portfolio`,
  description: profile.seoDescription,
  keywords: [
    "Aanjney Sharma",
    "JECRC",
    "BTech CSE",
    "Web Developer",
    "Jaipur",
    "React",
    "Node.js",
    "Portfolio",
  ],
  openGraph: {
    title: `${profile.name} — BTech CSE Portfolio`,
    description: profile.seoDescription,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — BTech CSE Portfolio`,
    description: profile.seoDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: "https://aanjneysharma.vercel.app",
    sameAs: [profile.socials.linkedin, profile.socials.github],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jaipur",
      addressCountry: "IN",
    },
    alumniOf: [
      {
        "@type": "CollegeOrUniversity",
        name: "Jaipur Engineering College and Research Centre",
      },
      {
        "@type": "CollegeOrUniversity",
        name: "Government Polytechnic College, Tonk",
      },
    ],
    knowsAbout: [
      "HTML",
      "CSS",
      "React",
      "Node.js",
      "REST API",
      "PHP",
      "MySQL",
      "Python",
      "C++",
      "Arduino",
    ],
  };

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
