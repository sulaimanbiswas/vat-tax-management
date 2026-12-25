"use client";

import type { DocumentOutputOptions } from "@/lib/paper-sizes";
import { prepareDocumentOutput } from "./browser-output";
import { documentPageEnd } from "./document-page-layout";

export const certificatePdfName = (prefix: string, documentNumber: unknown) => {
  const safe = String(documentNumber ?? "").replace(/[^a-zA-Z0-9._-]+/g, "-");
  return safe ? `${prefix}-${safe}.pdf` : `${prefix}.pdf`;
};

function measurePageBreaks(element: HTMLElement) {
  const origin = element.getBoundingClientRect().top;
  const tableHeaders = Array.from(
    element.querySelectorAll("table"),
    (table) => {
      const header = table.tHead?.getBoundingClientRect();
      return header
        ? {
            top: Math.floor(header.top - origin),
            bottom: Math.ceil(header.bottom - origin),
            end: Math.ceil(table.getBoundingClientRect().bottom - origin),
          }
        : undefined;
    },
  ).filter((header) => header !== undefined);
  const breaks = Array.from(
    element.querySelectorAll(
      "tbody > tr, tfoot > tr, :scope > :not(table), :scope > table, section > table",
    ),
    (node) => Math.floor(node.getBoundingClientRect().top - origin),
  )
    .filter(
      (offset) =>
        !tableHeaders.some(
          ({ top, bottom }) => offset > top && offset < bottom - 1,
        ),
    )
    .sort((a, b) => a - b);
  return { breaks, tableHeaders };
}

export async function downloadDocumentPdf(
  source: Document,
  filename: string,
  options: DocumentOutputOptions,
) {
  const [{ default: renderCanvas }, { jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);
  const { pages, restore } = await prepareDocumentOutput(source, options);
  try {
    let pdf: InstanceType<typeof jsPDF> | undefined;

    for (const page of pages) {
      const {
        element,
        paper,
        width,
        imageWidth,
        mmPerPixel,
        pageHeight,
        left,
        top,
      } = page;
      const height =
        page.height || Math.ceil(element.getBoundingClientRect().height);
      if (!height) throw new Error("The document is not visible.");
      const orientation = paper[0] > paper[1] ? "landscape" : "portrait";
      const { breaks, tableHeaders } =
        height > pageHeight
          ? measurePageBreaks(element)
          : { breaks: [], tableHeaders: [] };
      const capture = async (from: number, rows: number) => {
        const canvas = await renderCanvas(element, {
          backgroundColor: "#ffffff",
          width,
          height: rows,
          y: from,
          scale: Math.min(2, 4096 / width, 4096 / rows),
          logging: false,
        });
        try {
          return canvas.toDataURL("image/jpeg", 0.94);
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      };
      const headerImages = new Map<number, string>();
      let start = 0;

      while (start < height) {
        const header = tableHeaders.find(
          ({ top, bottom, end }) =>
            start > top &&
            start >= bottom - 1 &&
            start < end &&
            bottom - top < pageHeight / 3,
        );
        const headerHeight = header ? header.bottom - header.top : 0;
        const limit = Math.min(start + pageHeight - headerHeight, height);
        const end =
          limit < height ? documentPageEnd(start, limit, breaks) : height;
        const image = await capture(start, end - start);

        if (pdf) pdf.addPage([...paper], orientation);
        else pdf = new jsPDF({ unit: "mm", format: [...paper], orientation });

        if (header && headerHeight > 0) {
          let headerImage = headerImages.get(header.top);
          if (!headerImage) {
            headerImage = await capture(header.top, headerHeight);
            headerImages.set(header.top, headerImage);
          }
          pdf.addImage(
            headerImage,
            "JPEG",
            left,
            top,
            imageWidth,
            headerHeight * mmPerPixel,
          );
        }
        pdf.addImage(
          image,
          "JPEG",
          left,
          top + headerHeight * mmPerPixel,
          imageWidth,
          (end - start) * mmPerPixel,
        );
        start = end;
      }
    }

    pdf?.save(filename);
  } finally {
    restore();
  }
}
