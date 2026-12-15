import { cn } from "@/lib/utils";

type BrandMarkProps = { className?: string; title?: string };

export function BrandMark({ className, title = "RinnAPI" }: BrandMarkProps) {
  return (
    <svg
      aria-label={title}
      role="img"
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0", className)}
    >
      <path d="M10 17h13.8c6.1 0 9.4 3.1 9.4 8.1s-3.5 8.1-9.4 8.1H17v14.8" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M54 47H40.2c-6.1 0-9.4-3.1-9.4-8.1s3.5-8.1 9.4-8.1H47V16" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17 17l30 30" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round"/>
      <path d="M25.5 25.5l13 13" stroke="currentColor" strokeWidth="1.5" stroke="currentColor" opacity=".35"/>
      <circle cx="32" cy="32" r="5.2" fill="currentColor"/>
      <circle cx="32" cy="32" r="9.1" stroke="currentColor" strokeWidth="1" opacity=".24"/>
      <path d="M10 12.5h6M47.5 51.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".55"/>
      <circle cx="10" cy="17" r="2.2" fill="currentColor"/>
      <circle cx="54" cy="47" r="2.2" fill="currentColor"/>
    </svg>
  );
}
