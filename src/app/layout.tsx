import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Salem Zaafrou | Full-Stack Web Developer & Cybersecurity Enthusiast",
  description:
    "Personal portfolio of Salem Zaafrou — Full-Stack Web Developer & Cybersecurity Enthusiast based in Marrakech, Morocco. Explore projects, technical stack, experience, and contact.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAFAFA] text-slate-900">
        {children}
      </body>
    </html>
  );
}
