import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Joins class names and resolves conflicting Tailwind classes (used by shadcn/ui).
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
