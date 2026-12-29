import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Panel Moderator",
    template: "%s | Moderator Pelerun",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ModeratorRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-screen bg-paper text-ink">{children}</div>;
}
