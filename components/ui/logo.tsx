"use client";

import Image from "next/image";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
  href?: string;
}

const sizeClasses = {
  sm: {
    image: "h-8 w-8",
    icon: "h-6 w-6",
    text: "text-lg",
  },
  md: {
    image: "h-12 w-12",
    icon: "h-8 w-8",
    text: "text-xl",
  },
  lg: {
    image: "h-16 w-16",
    icon: "h-12 w-12",
    text: "text-4xl",
  },
};

export function Logo({ size = "md", className, href }: LogoProps) {
  const sizes = sizeClasses[size];

  const LogoContent = () => (
    <div className={cn("flex items-center space-x-3", className)}>
      {/* QueryHub SVG Logo */}
      <div className="relative">
        <Image
          src="/logo.png"
          alt="QueryHub Logo"
          width={size === "sm" ? 32 : size === "md" ? 48 : 64}
          height={size === "sm" ? 32 : size === "md" ? 48 : 64}
          className={cn("object-contain", sizes.image)}
          onError={(e) => {
            // Hide image and show fallback icon if load fails
            e.currentTarget.style.display = "none";
            const fallback =
              e.currentTarget.parentNode?.querySelector(".logo-fallback");
            if (fallback) {
              (fallback as HTMLElement).style.display = "block";
            }
          }}
        />

        {/* Fallback icon (hidden by default) */}
        <BarChart3
          className={cn("logo-fallback text-foreground hidden", sizes.icon)}
        />
      </div>
      {/* QueryHub Text Logo */}
      <span className={cn("text-foreground", sizes.text)}>QueryHub</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="hover:opacity-80 transition-opacity">
        <LogoContent />
      </Link>
    );
  }

  return <LogoContent />;
}
