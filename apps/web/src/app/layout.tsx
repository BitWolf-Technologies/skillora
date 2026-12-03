import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./globals.css";
import { Providers } from "@/components/providers";
export const metadata: Metadata = {
  icons: { icon: "/skillora-mark.svg" },
  title: "Skillora — A little learning. A world of possibilities.",
  description:
    "Your next chapter starts here. A functional learning platform demonstration developed by BIT-WOLF.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
