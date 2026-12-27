"use client";

import React from "react";

interface FoodLogoProps {
  /**
   * "badge"   -> Crisp white FOoD wordmark inside a rounded #111111 badge (ideal for navbars & auth cards)
   * "dark"    -> Crisp black FOoD wordmark on transparent light surfaces
   * "light"   -> Crisp white FOoD wordmark on transparent dark surfaces (ideal for footers & dark headers)
   * "compact" -> Square panda double-o monogram icon (mobile header / favicon match)
   */
  variant?: "badge" | "dark" | "light" | "compact";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const WORDMARK_HEIGHT = {
  sm: 26,
  md: 32,
  lg: 42,
  xl: 56,
};

const COMPACT_SIZE = {
  sm: 30,
  md: 36,
  lg: 44,
  xl: 56,
};

/**
 * Compact square panda double-o monogram icon for mobile branding & app icon parity.
 */
export function FoodIcon({
  size = "md",
  inverted = false,
  className = "",
}: {
  size?: "sm" | "md" | "lg" | "xl";
  inverted?: boolean;
  className?: string;
}) {
  const px = COMPACT_SIZE[size];
  const bg = inverted ? "#FFFFFF" : "#111111";
  const fg = inverted ? "#111111" : "#FFFFFF";

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="FOoD icon"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill={bg} />
      {/* Panda ears crowning the twin o's */}
      <circle cx="17.5" cy="18.5" r="7.5" fill={fg} />
      <circle cx="46.5" cy="18.5" r="7.5" fill={fg} />
      <circle cx="17.5" cy="18.5" r="3.4" fill={bg} />
      <circle cx="46.5" cy="18.5" r="3.4" fill={bg} />
      {/* Twin "o" rings acting as panda eyes & serving plates */}
      <circle cx="21" cy="34.5" r="11.5" fill={fg} />
      <circle cx="43" cy="34.5" r="11.5" fill={fg} />
      <ellipse
        cx="22.2"
        cy="34.5"
        rx="5.2"
        ry="6.1"
        transform="rotate(-12 22.2 34.5)"
        fill={bg}
      />
      <ellipse
        cx="41.8"
        cy="34.5"
        rx="5.2"
        ry="6.1"
        transform="rotate(12 41.8 34.5)"
        fill={bg}
      />
      <circle cx="20.6" cy="32.2" r="2" fill={fg} />
      <circle cx="40.2" cy="32.2" r="2" fill={fg} />
      {/* Minimal nose / savory drop */}
      <path
        d="M29.4 45.4C29.4 44.1 30.6 43.3 32 43.3C33.4 43.3 34.6 44.1 34.6 45.4C34.6 46.8 33.1 48.3 32 48.3C30.9 48.3 29.4 46.8 29.4 45.4Z"
        fill={fg}
      />
    </svg>
  );
}

/**
 * Custom-drawn FOoD brand wordmark.
 * Preserves exact capitalization: uppercase F, lowercase o, lowercase o, uppercase D.
 * The twin lowercase "o" letters double as a subtle panda face and twin serving bowls.
 */
export function FoodLogo({
  variant = "badge",
  size = "md",
  className = "",
}: FoodLogoProps) {
  if (variant === "compact") {
    return <FoodIcon size={size} className={className} />;
  }

  const height = WORDMARK_HEIGHT[size];
  const isBadge = variant === "badge";
  const isLightOnDark = variant === "light" || isBadge;
  const ink = isLightOnDark ? "#FFFFFF" : "#111111";
  const counter = isLightOnDark ? "#111111" : "#FFFFFF";
  const mutedLine = isLightOnDark ? "rgba(255,255,255,0.22)" : "rgba(17,17,17,0.14)";

  const svg = (
    <svg
      height={height}
      viewBox="0 0 186 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="FOoD"
      className={isBadge ? "block" : className}
    >
      {/* Subtle panda ears tucked above the twin lowercase "o"s */}
      <circle cx="67.5" cy="12" r="6.8" fill={ink} />
      <circle cx="67.5" cy="12" r="3" fill={counter} />
      <circle cx="114.5" cy="12" r="6.8" fill={ink} />
      <circle cx="114.5" cy="12" r="3" fill={counter} />

      {/* Custom uppercase "F" — bold geometric stroke with crisp rounded terminals */}
      <path
        d="M12 10H46V19.2H22.8V26.2H42V35H22.8V50H12V10Z"
        fill={ink}
      />
      {/* Subtle bite/notch detail on F crossbar corner */}
      <circle cx="46" cy="10" r="2" fill={counter} opacity="0.01" />

      {/* First lowercase "o" — left panda eye / serving bowl */}
      <circle cx="69" cy="34" r="16.2" fill={ink} />
      <ellipse
        cx="70.8"
        cy="34"
        rx="7.3"
        ry="8.6"
        transform="rotate(-12 70.8 34)"
        fill={counter}
      />
      {/* Specular gleam / pearl */}
      <circle cx="68.5" cy="30.6" r="2.6" fill={ink} />
      {/* Tiny bowl rim arc underline */}
      <path
        d="M57 42.5C60.2 46.2 64.4 48.2 69 48.2"
        stroke={mutedLine}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Second lowercase "o" — right panda eye / serving bowl */}
      <circle cx="113" cy="34" r="16.2" fill={ink} />
      <ellipse
        cx="111.2"
        cy="34"
        rx="7.3"
        ry="8.6"
        transform="rotate(12 111.2 34)"
        fill={counter}
      />
      <circle cx="109.1" cy="30.6" r="2.6" fill={ink} />
      <path
        d="M125 42.5C121.8 46.2 117.6 48.2 113 48.2"
        stroke={mutedLine}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Minimal panda nose / savory droplet uniting the twin o's */}
      <path
        d="M87.4 47.4C87.4 45.6 89 44.4 91 44.4C93 44.4 94.6 45.6 94.6 47.4C94.6 49.4 92.6 51.6 91 51.6C89.4 51.6 87.4 49.4 87.4 47.4Z"
        fill={ink}
      />

      {/* Custom uppercase "D" — bold geometric counter balanced with the twin o's */}
      <path
        d="M137 10H154.5C168.4 10 176 18.2 176 30C176 41.8 168.4 50 154.5 50H137V10ZM147.8 19.2V40.8H154C161.4 40.8 165.1 36.8 165.1 30C165.1 23.2 161.4 19.2 154 19.2H147.8Z"
        fill={ink}
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );

  if (isBadge) {
    const paddingClass =
      size === "sm"
        ? "px-2.5 py-1 rounded-xl"
        : size === "md"
        ? "px-3.5 py-1.5 rounded-2xl"
        : size === "lg"
        ? "px-5 py-2.5 rounded-2xl"
        : "px-6 py-3 rounded-3xl";

    return (
      <span
        className={`inline-flex items-center justify-center bg-[#111111] border border-neutral-800 shadow-sm transition-transform duration-200 hover:scale-[1.02] ${paddingClass} ${className}`}
      >
        {svg}
      </span>
    );
  }

  return <span className={`inline-flex items-center ${className}`}>{svg}</span>;
}
