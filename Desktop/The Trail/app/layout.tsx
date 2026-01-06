import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Use Inter for clean UI
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "The Trail — India",
  description: "A living digital travel atlas and memory archive.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={cn(inter.className, "bg-zinc-950 text-zinc-100 antialiased min-h-screen")}>
        {children}
      </body>
    </html>
  );
}
