import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Winer · Voice rehearsal for founders",
  description: "Talk through a decision, listen back, and save the smallest useful experiment. No account or key needed.",
  openGraph: {
    title: "Winer · Voice rehearsal for founders",
    description: "A private microphone rehearsal and decision journal, with no account or key required.",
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
