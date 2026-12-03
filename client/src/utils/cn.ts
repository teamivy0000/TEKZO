type ClassValue = string | false | null | undefined;

/** Joins class names, ignoring falsy values. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
