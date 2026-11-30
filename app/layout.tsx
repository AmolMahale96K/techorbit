import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "TechOrbit — Where Technology Meets Understanding",
    template: "%s | TechOrbit",
  },
  description:
    "Learn programming, databases, cloud and more with practical courses and carefully crafted study notes.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <main className="site-main" id="main-content">{children}</main>
      </body>
    </html>
  );
}
