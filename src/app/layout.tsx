import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/public/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://salemzaafrou.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Salem Zaafrou | Full-Stack Web Developer & Cybersecurity Enthusiast",
  description:
    "Personal portfolio of Salem Zaafrou — Full-Stack Web Developer & Cybersecurity Enthusiast based in Marrakech, Morocco. Explore projects, technical stack, experience, and contact.",
  keywords: [
    "Salem Zaafrou",
    "Full-Stack Web Developer",
    "Cybersecurity Enthusiast",
    "Next.js",
    "Laravel",
    "React",
    "TypeScript",
    "Marrakech",
    "Morocco",
  ],
  authors: [{ name: "Salem Zaafrou", url: siteUrl }],
  creator: "Salem Zaafrou",
  openGraph: {
    title: "Salem Zaafrou | Full-Stack Web Developer & Cybersecurity Enthusiast",
    description:
      "Building secure, scalable, and high-performance web applications with Next.js, Laravel, React, and TypeScript.",
    url: "/",
    siteName: "Salem Zaafrou Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Salem Zaafrou | Full-Stack Web Developer & Cybersecurity Enthusiast",
    description:
      "Full-Stack Web Developer & Cybersecurity Enthusiast based in Marrakech, Morocco.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Salem Zaafrou",
  jobTitle: "Full-Stack Web Developer & Cybersecurity Enthusiast",
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Marrakech",
    addressCountry: "MA",
  },
  sameAs: [
    "https://github.com/Salem-1822",
    "https://linkedin.com/in/salem-zaafrou",
  ],
};

const themeInitScript = `
(function () {
  try {
    var saved = window.localStorage.getItem('sz-theme');
    var theme = saved === 'light' ? 'light' : 'dark';
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}