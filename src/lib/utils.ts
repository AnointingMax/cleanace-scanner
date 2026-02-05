import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { COLORS } from "./constants"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const returnColors = (color1: string, color2: string) => [color1, color2]
  .filter(c => Number(c))
  .map(c => COLORS[c])
  .join(", ")

export function padBarcodeID(str: string): string {
  const targetLength = 10;
  const strLength = str.length;

  if (strLength >= targetLength) {
    return str;
  }

  const zerosNeeded = targetLength - strLength - 1; // -1 for the leading '1'
  return '1' + '0'.repeat(zerosNeeded) + str;
}

type GarmentCount = {
  name: string;
  count: number;
};

export function extractGarments(summary: string): GarmentCount[] {
  return (summary ?? "")
    .split(/<br\s*\/?>/i)
    .map(s => s.trim())
    .filter(Boolean)
    .filter(line => !/^credit used/i.test(line))
    .map(line => {
      const match = line.match(/^(.*?)\s*x\s*(\d+)$/i);

      if (!match) return null;

      return {
        name: match[1].trim(),
        count: Number(match[2]),
      };
    })
    .filter(Boolean) as GarmentCount[];
}