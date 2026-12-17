import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Winer · A founder hunch. One honest test.",
  description: "A private founder decision journal. Define a test, choose a success signal, and record what actually happened. No account or key needed.",
  openGraph: {
    title: "Winer · A founder hunch. One honest test.",
    description: "A keyless decision journal with a 60-second fictional example.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
