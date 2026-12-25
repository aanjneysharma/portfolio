import GlitchShinyHeading from "@/components/ui/GlitchShinyHeading";

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export default function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="mb-10 sm:mb-12">
      <div className="flex items-center gap-3 font-mono-hud text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted)] mb-3">
        <span>{index}</span>
        <span className="w-6 h-px bg-[var(--color-border-strong)]" />
        <span>{eyebrow}</span>
      </div>
      <GlitchShinyHeading
        text={title}
        className="text-3xl sm:text-4xl"
      />
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-[var(--color-muted)] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
