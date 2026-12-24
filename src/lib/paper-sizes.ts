export const paperSizes = {
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  A6: [105, 148],
  B5: [176, 250],
  Letter: [215.9, 279.4],
  Legal: [215.9, 355.6],
  Tabloid: [279.4, 431.8],
  Executive: [184.15, 266.7],
} as const;

export type PaperSize = keyof typeof paperSizes;
export const paperSizeNames = Object.keys(paperSizes) as PaperSize[];
export type PaperDimensions = readonly [width: number, height: number];
export type PrintOrientation = "portrait" | "landscape";

export const marginEdges = ["top", "right", "bottom", "left"] as const;
export type PaperMargins = Record<(typeof marginEdges)[number], number>;
export const maxPaperMargin = 60;

export interface CustomPaperSize {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  margins: PaperMargins;
}

export interface DocumentOutputSettings {
  paperSize: PaperSize;
  orientation: PrintOrientation;
  marginMm: number;
  customPaperSizeId?: string;
  customPaperSizes?: CustomPaperSize[];
}

export interface DocumentOutputOptions {
  paper?: PaperDimensions;
  margins: PaperMargins;
  fontScale: number;
}

export const uniformPaperMargins = (margin: number): PaperMargins => ({
  top: margin,
  right: margin,
  bottom: margin,
  left: margin,
});

export function orientPaper(
  [width, height]: PaperDimensions,
  orientation: PrintOrientation,
): PaperDimensions {
  const short = Math.min(width, height);
  const long = Math.max(width, height);
  return orientation === "landscape" ? [long, short] : [short, long];
}

export const customPaperDimensions = (
  size: CustomPaperSize,
): PaperDimensions => [size.widthMm, size.heightMm];

export const printableArea = (
  [width, height]: PaperDimensions,
  margins: PaperMargins,
): PaperDimensions => [
  width - margins.left - margins.right,
  height - margins.top - margins.bottom,
];

export const fitsPaper = (paper: PaperDimensions, margins: PaperMargins) =>
  marginEdges.every(
    (edge) =>
      Number.isFinite(margins[edge]) &&
      margins[edge] >= 0 &&
      margins[edge] <= maxPaperMargin,
  ) && printableArea(paper, margins).every((size) => size >= 35);

export function defaultDocumentOutput(
  settings?: Partial<DocumentOutputSettings>,
): DocumentOutputOptions & { paper: PaperDimensions } {
  const custom = settings?.customPaperSizes?.find(
    ({ id }) => id === settings.customPaperSizeId,
  );
  const orientation = settings?.orientation || "portrait";
  const standard = paperSizes[settings?.paperSize || "A4"] || paperSizes.A4;
  const paper = orientPaper(
    custom ? customPaperDimensions(custom) : standard,
    orientation,
  );
  const margins =
    custom?.margins || uniformPaperMargins(settings?.marginMm ?? 10);
  return { paper, margins, fontScale: 100 };
}

export const paperMarginCss = (margins: PaperMargins) =>
  marginEdges.map((edge) => `${margins[edge]}mm`).join(" ");

export function documentOutputSettings(
  settings: DocumentOutputSettings,
): DocumentOutputSettings {
  const {
    paperSize,
    orientation,
    marginMm,
    customPaperSizeId,
    customPaperSizes,
  } = settings;
  return {
    paperSize,
    orientation,
    marginMm,
    customPaperSizeId,
    customPaperSizes,
  };
}

export const tdsReturnPapers = {
  portrait: paperSizes.Letter,
  landscape: [(1545 * 25.4) / 96, (1118 * 25.4) / 96] as PaperDimensions,
};
