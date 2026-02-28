"use client";
import * as React from "react";
import clsx from "clsx";

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={clsx(
        "w-full rounded-xl border border-uvBorder bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-unetBlue/30",
        props.className
      )}
    />
  );
}
