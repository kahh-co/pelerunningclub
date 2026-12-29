import type { Metadata } from "next";
import DocsSection from "@/components/DocsSection";
import GallerySection from "@/components/GallerySection";
import Hero from "@/components/Hero";
import JoinSection from "@/components/JoinSection";
import ScheduleSection from "@/components/ScheduleSection";
import StepStrip from "@/components/StepStrip";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <StepStrip />
      <ScheduleSection />
      <GallerySection />
      <DocsSection />
      <JoinSection />
    </>
  );
}
