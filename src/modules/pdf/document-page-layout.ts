import {
  paperMarginCss,
  printableArea,
  type PaperDimensions,
  type PaperMargins,
} from "@/lib/paper-sizes";

export const pixelsPerMm = 96 / 25.4;

// Keep a minimum layout width for statutory tables on very narrow stock.
const minimumLayoutWidth = 400;

export function documentPageLayout(
  paper: PaperDimensions,
  margins: PaperMargins,
  fixedSize?: { width: number; height: number },
) {
  const [contentWidth, contentHeight] = printableArea(paper, margins);
  const width =
    fixedSize?.width ??
    Math.max(minimumLayoutWidth, Math.ceil(contentWidth * pixelsPerMm));
  const height = fixedSize?.height ?? 0;
  // Leave one CSS pixel for the browser's page-height rounding.
  const mmPerPixel = height
    ? Math.min(contentWidth / width, (contentHeight - 1 / pixelsPerMm) / height)
    : contentWidth / width;
  const imageWidth = width * mmPerPixel;

  return {
    width,
    height,
    mmPerPixel,
    imageWidth,
    pageHeight: height || Math.floor(contentHeight / mmPerPixel),
    left: margins.left + (contentWidth - imageWidth) / 2,
    top: margins.top,
  };
}

export function documentPageEnd(
  top: number,
  limit: number,
  breaks: readonly number[],
) {
  // Leave room for a natural break without producing nearly empty pages.
  const earliest = top + (limit - top) * 0.55;
  for (let index = breaks.length - 1; index >= 0; index--) {
    const offset = breaks[index];
    if (offset < earliest) break;
    if (offset <= limit) return offset;
  }
  return limit;
}

export function documentPrintPageRules(
  pages: readonly { paper: PaperDimensions; mmPerPixel: number }[],
  margins: PaperMargins,
) {
  const firstPaper = pages[0].paper;
  const firstPaperKey = firstPaper.join("x");
  const paperNames = new Map<string, string>();
  const pageStyles: string[] = [];
  const margin = paperMarginCss(margins);
  const descriptors = ([width, height]: PaperDimensions) =>
    `size: ${width}mm ${height}mm !important; margin: ${margin} !important;`;
  const sheetStyles = pages.map(({ paper, mmPerPixel }, index) => {
    const key = paper.join("x");
    // Match the opening page to the default sheet so its first block does
    // not trigger a transition from the unnamed page to a named page.
    let name = key === firstPaperKey ? "auto" : paperNames.get(key);
    if (!name) {
      name = `document-output-${paperNames.size}`;
      paperNames.set(key, name);
      pageStyles.push(`@page ${name} { ${descriptors(paper)} }`);
    }
    return `[data-output-page="${index}"] {
      page: ${name} !important;
      zoom: ${mmPerPixel * pixelsPerMm} !important;
    }`;
  });

  // The preview templates also declare an unnamed page rule for native printing.
  return `@page { ${descriptors(firstPaper)} }
    ${pageStyles.join("\n")}
    ${sheetStyles.join("\n")}`;
}
