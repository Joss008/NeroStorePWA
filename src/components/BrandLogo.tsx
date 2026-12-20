"use client";

import MetallicPaint from "./MetallicPaint";

interface BrandLogoProps {
  className?: string;
}

/**
 * Logo oficial de NeroStore idéntico al de page_blox (base + efecto MetallicPaint).
 */
export default function BrandLogo({ className = "h-9 w-24 sm:h-10 sm:w-28" }: BrandLogoProps) {
  return (
    <div className={`relative ${className}`}>
      <img
        src="/admin/logo.png"
        alt="NeroStore"
        className="absolute inset-0 w-full h-full object-contain"
      />
      <div className="absolute inset-0 pointer-events-none">
        <MetallicPaint
          imageSrc="/admin/logo-letters.png"
          speed={0.8}
          scale={1}
          density={3.2}
          softness={0.14}
          edgeBend={0.55}
          mouseTilt={0.45}
          intro
          fallback={null}
        />
      </div>
    </div>
  );
}
