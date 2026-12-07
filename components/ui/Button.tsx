import React from "react";
import Link from "next/link";

type Variant =
  | "primary"
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "sand"
  | "destructive"
  | "link";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
  children: React.ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-forest text-white hover:bg-forest-light shadow-sm active:scale-[0.99]",
  default:
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm active:scale-[0.99]",
  secondary:
    "bg-navy text-white hover:bg-navy-light shadow-sm active:scale-[0.99]",
  sand: "bg-sand text-navy hover:bg-[#C3E4E6] border border-border-warm",
  outline:
    "bg-white text-navy border border-border-warm hover:border-navy/30 hover:bg-cream",
  ghost: "bg-transparent text-navy hover:bg-sand/70",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  link: "text-primary underline-offset-4 hover:underline",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3.5 py-2 text-xs rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-lg gap-2",
  lg: "px-6 py-3 text-sm sm:text-base rounded-xl gap-2",
  icon: "h-10 w-10 rounded-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  href,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
