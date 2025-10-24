import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/navigation";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tidbit",
  description: "AI chat with memories",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${openSans.variable} antialiased font-sans`}
      >
        <Navigation />
        <main className="ml-24 min-h-screen bg-background">
          <div className="h-screen w-full flex justify-center p-4 gap-4">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
