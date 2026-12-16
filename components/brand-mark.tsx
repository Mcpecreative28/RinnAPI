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
      <path d="M12 13H25C32 13 36 17 36 24C36 30 32 34 25 34H18V51" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="round"/>
      <path d="M18 51H31C38 51 42 47 42 40C42 34 38 30 31 30H27" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="round"/>
      <path d="M36 24H51V13" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="round"/>
      <path d="M42 40H51V51" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="round"/>
      <path d="M27 30L36 24" stroke="#ed633c" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="27" cy="30" r="4.5" fill="#ed633c"/>
      <circle cx="12" cy="13" r="2.5" fill="currentColor"/>
      <circle cx="51" cy="13" r="2.5" fill="currentColor"/>
      <circle cx="51" cy="51" r="2.5" fill="currentColor"/>
    </svg>
  );
}
