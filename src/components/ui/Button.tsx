"use client";
import * as React from "react";
import clsx from "clsx";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "cta" | "danger";
  leftIcon?: React.ReactNode;
};

export function Button({ variant="primary", leftIcon, className, children, ...props }: Props) {
  const styles: Record<string, string> = {
    primary: "bg-unetBlue text-white hover:opacity-90",
    cta: "bg-unetOrange text-white hover:opacity-90",
    secondary: "bg-white border border-uvBorder text-uvText hover:bg-slate-50",
    ghost: "bg-transparent text-uvText hover:bg-slate-100",
    danger: "bg-red-600 text-white hover:opacity-90",
  };
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition",
        styles[variant],
        className
      )}
      {...props}
    >
      {leftIcon}
      {children}
    </button>
  );
}
