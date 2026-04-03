import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { COLORS, GARMENT_PIECES, storeKeys } from "./constants";
import type { TGarment } from "@/api";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export const returnColors = (color1: string, color2: string) =>
	[color1, color2]
		.filter((c) => Number(c))
		.map((c) => COLORS[c])
		.join(", ");

export function padBarcodeID(str: string, store: string): string {
	const targetLength = 10;
	const strLength = str.length;
	const barcodeStart = storeKeys[store].barcodeStart;

	if (strLength >= targetLength) {
		return str;
	}

	const zerosNeeded = targetLength - strLength - 1; // -1 for the leading '1'
	return barcodeStart + "0".repeat(zerosNeeded) + str;
}

type GarmentCount = {
	name: string;
	count: number;
};

function stripSourceSuffix(name: string) {
	return name.replace(/\s*\(([A-Z])\)\s*$/, "").trim();
}

export function extractGarments(summary: string): GarmentCount[] {
	return (summary ?? "")
		.split(/<br\s*\/?>/i)
		.map((s) => s.trim())
		.filter(Boolean)
		.filter((line) => !/^credit used/i.test(line))
		.map((line) => {
			const match = line.match(/^(.*?)\s*x\s*(\d+)$/i);

			if (!match) return null;

			return {
				name: match[1].trim(),
				count: Number(match[2]),
			};
		})
		.filter(Boolean) as GarmentCount[];
}

function expandGarmentTypes(summary: string): string[] {
	const parsed = extractGarments(summary);
	const expanded: string[] = [];

	for (const { name, count } of parsed) {
		const cleanName = stripSourceSuffix(name);

		const piecesPerUnit = GARMENT_PIECES[cleanName];

		if (!piecesPerUnit) {
			throw new Error(`Unknown garment type: ${name}`);
		}

		// count = number of ordered units
		// piecesPerUnit = physical garments per unit
		const totalPhysical = count * piecesPerUnit;

		for (let i = 0; i < totalPhysical; i++) {
			expanded.push(name);
		}
	}

	return expanded;
}

export function attachGarmentTypes({
	summary,
	garments,
	customerName,
}: {
	summary: string;
	customerName: string;
	garments: Omit<TGarment, "type">[];
}): TGarment[] {
	const expandedTypes = expandGarmentTypes(summary);

	if (expandedTypes.length !== garments.length) {
		throw new Error(`Garment count mismatch (expected ${expandedTypes.length} but got ${garments.length})`);
	}

	return garments.map((garment, index) => ({
		...garment,
		type: expandedTypes[index],
		customerName,
	}));
}
