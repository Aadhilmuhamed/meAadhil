import { Toaster } from "@/components/ui/sonner";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./portfolio.css";

export const metadata = {
  title: "Aadhil Muhamed | Full-Stack Software Engineer",
  description: "Explore Aadhil Muhamed’s React, Next.js and TypeScript work in travel, e-commerce and SaaS. Based in Sri Lanka and working remotely.",
};
export const viewport = { themeColor: "#f8faf6" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}<Toaster /></body>
    </html>
  );
}
