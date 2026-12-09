import type { ReactNode } from "react";

/**
 * Line-art organs for the home hero, each paired with the conditions our programs
 * support. Drawn on a 100 x 100 grid, stroked in gold by CSS (.ho-art).
 *
 * x / y place the organ in the hero visual (percent of the square);
 * bx / by are where that organ sits in the body figure (same units), used for the
 * leader line and the fly-out start point; depth scales the pointer parallax.
 */
export interface Organ {
  id: string;
  name: string;
  conditions: string;
  x: number;
  y: number;
  bx: number;
  by: number;
  depth: number;
  art: ReactNode;
}

export const ORGANS: Organ[] = [
  {
    id: "thyroid",
    name: "Thyroid",
    conditions: "Hypothyroidism · Hyperthyroidism",
    x: 15,
    y: 11,
    bx: 50,
    by: 19,
    depth: 0.6,
    art: (
      <>
        <path className="ho-soft" d="M50 8 V92 M44 18 H56 M44 26 H56 M44 80 H56 M44 88 H56" />
        <path d="M46 46 C40 30 28 26 24 34 C20 44 24 64 32 70 C38 74 44 68 46 60 Z" />
        <path d="M54 46 C60 30 72 26 76 34 C80 44 76 64 68 70 C62 74 56 68 54 60 Z" />
        <path d="M46 50 C48 55 52 55 54 50" />
      </>
    ),
  },
  {
    id: "heart",
    name: "Heart",
    conditions: "High BP · High cholesterol",
    x: 85,
    y: 13,
    bx: 52,
    by: 27,
    depth: 1,
    art: (
      <>
        <path d="M38 36 C26 38 20 50 24 63 C29 79 44 91 56 91 C70 89 80 75 80 59 C80 45 72 35 60 34 C54 33 46 34 38 36 Z" />
        <path d="M46 35 C46 23 50 15 60 15 C70 15 73 23 72 32" />
        <path d="M54 16 L52 6 M60 15 V5 M66 16 L68 7" />
        <path d="M40 37 C36 27 30 23 22 25" />
        <path className="ho-soft" d="M58 42 C51 56 51 70 58 85 M36 52 C42 60 50 62 57 60" />
      </>
    ),
  },
  {
    id: "liver",
    name: "Liver",
    conditions: "Fatty liver",
    x: 12,
    y: 38,
    bx: 46,
    by: 33,
    depth: 0.8,
    art: (
      <>
        <path d="M8 42 C12 29 30 25 50 25 C68 25 84 22 91 30 C95 37 88 45 76 53 C64 61 48 70 34 72 C21 74 10 66 8 56 Z" />
        <path className="ho-soft" d="M58 27 C56 41 54 53 50 67" />
        <path d="M45 63 C42 71 49 76 54 69" />
      </>
    ),
  },
  {
    id: "stomach",
    name: "Gut",
    conditions: "Acidity · IBS · Bloating",
    x: 87,
    y: 39,
    bx: 55,
    by: 33,
    depth: 0.7,
    art: (
      <>
        <path d="M40 10 C40 22 34 29 30 40 C24 54 26 72 40 80 C54 88 74 84 80 70 C84 60 78 52 70 54 C62 56 60 64 54 64 C46 64 46 52 50 40 C54 30 52 20 52 10" />
        <path d="M80 70 C86 75 88 82 84 90" />
        <path className="ho-soft" d="M36 50 C42 60 56 72 72 66" />
      </>
    ),
  },
  {
    id: "kidneys",
    name: "Kidneys",
    conditions: "Kidney stones · High uric acid",
    x: 13,
    y: 64,
    bx: 50,
    by: 39,
    depth: 0.9,
    art: (
      <>
        <path d="M37 18 C23 18 16 33 16 48 C16 64 24 76 37 76 C45 76 47 68 43 60 C39 54 39 45 43 39 C47 31 45 18 37 18 Z" />
        <path d="M63 18 C77 18 84 33 84 48 C84 64 76 76 63 76 C55 76 53 68 57 60 C61 54 61 45 57 39 C53 31 55 18 63 18 Z" />
        <path className="ho-soft" d="M42 52 C46 64 46 80 44 94 M58 52 C54 64 54 80 56 94" />
      </>
    ),
  },
  {
    id: "pancreas",
    name: "Pancreas",
    conditions: "Type 2 diabetes · Prediabetes",
    x: 86,
    y: 64,
    bx: 51,
    by: 36,
    depth: 1.1,
    art: (
      <>
        <path d="M10 58 C10 45 23 41 34 45 C47 49 57 47 67 41 C76 36 87 36 89 43 C91 50 82 54 72 56 C60 58 50 62 40 66 C27 71 10 70 10 58 Z" />
        <path className="ho-soft" d="M17 58 C38 56 60 51 84 44" />
      </>
    ),
  },
  {
    id: "ovaries",
    name: "Ovaries",
    conditions: "PCOS · PCOD · Irregular cycles",
    x: 20,
    y: 89,
    bx: 50,
    by: 48,
    depth: 0.75,
    art: (
      <>
        <path d="M38 40 C38 31 62 31 62 40 C62 53 56 61 54 72 L54 86 H46 L46 72 C44 61 38 53 38 40 Z" />
        <path d="M40 37 C31 30 22 31 16 39 M60 37 C69 30 78 31 84 39" />
        <ellipse cx="18" cy="48" rx="7" ry="5" />
        <ellipse cx="82" cy="48" rx="7" ry="5" />
      </>
    ),
  },
];

/** Human outline the organs fly out of, on a 100 x 200 grid. */
export const BODY_PATH =
  "M44 30 L44 36 C34 38 26 42 24 52 L20 96 C20 100 26 100 27 96 L32 60 L34 104 L36 190 C36 196 46 196 46 190 L48 120 L52 120 L54 190 C54 196 64 196 64 190 L66 104 L68 60 L73 96 C74 100 80 100 80 96 L76 52 C74 42 66 38 56 36 L56 30";
