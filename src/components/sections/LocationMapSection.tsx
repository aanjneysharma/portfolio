"use client";

import dynamic from "next/dynamic";
import SectionHeading from "@/components/ui/SectionHeading";

const JaipurParticleMap = dynamic(
  () => import("@/components/canvas/JaipurParticleMap"),
  { ssr: false }
);

export default function LocationMapSection() {
  return (
    <section
      id="location"
      className="relative py-20 sm:py-24 border-t border-[var(--color-border)]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          index="07"
          eyebrow="Location"
          title="Based in Jaipur"
          subtitle="A particle map of India highlighting Rajasthan with a live beacon pointing to Jaipur."
        />
        <JaipurParticleMap />
      </div>
    </section>
  );
}
