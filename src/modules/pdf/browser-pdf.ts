"use client";

type PdfPage = {
  element: HTMLElement;
  paper?: readonly [width: number, height: number];
};

const a4 = [210, 297] as const;
const letter = [215.9, 279.4] as const;
const landscapeSchedule = [(1545 * 25.4) / 96, (1118 * 25.4) / 96] as const;

export const downloadBrowserPdf = async (
  pages: PdfPage[],
  filename: string,
) => {
  if (!pages.length) throw new Error("There are no pages to download.");
  const [{ default: renderCanvas }, { jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);
  let pdf: InstanceType<typeof jsPDF> | undefined;

  for (const { element, paper = a4 } of pages) {
    await element.ownerDocument.fonts.ready;
    await Promise.all(
      Array.from(element.querySelectorAll("img"), (image) =>
        image.decode().catch(() => undefined),
      ),
    );

    const bounds = element.getBoundingClientRect();
    const width = Math.ceil(bounds.width);
    const height = Math.ceil(bounds.height);
    if (width <= 0 || height <= 0)
      throw new Error("The document is not visible.");
    const [pageWidth, pageHeight] = paper;
    const fullPageHeight = Math.max(
      1,
      Math.round((width * pageHeight) / pageWidth),
    );
    const orientation = pageWidth > pageHeight ? "landscape" : "portrait";
    const rowStarts =
      height <= fullPageHeight
        ? []
        : Array.from(element.querySelectorAll("tr"), (row) =>
            Math.floor(row.getBoundingClientRect().top - bounds.top),
          ).sort((a, b) => a - b);

    let top = 0;
    let rowIndex = 0;
    while (top < height) {
      const limit = Math.min(top + fullPageHeight, height);
      let end = limit;
      if (limit < height) {
        while (rowIndex < rowStarts.length && rowStarts[rowIndex] <= limit) {
          if (rowStarts[rowIndex] > top + fullPageHeight / 2)
            end = rowStarts[rowIndex];
          rowIndex += 1;
        }
      }

      const canvas = await renderCanvas(element, {
        backgroundColor: "#ffffff",
        width,
        height: end - top,
        y: top,
        scale: 2,
        logging: false,
        onclone: (_document, clonedElement) => {
          clonedElement.style.boxShadow = "none";
        },
      });
      try {
        if (pdf) pdf.addPage([...paper], orientation);
        else pdf = new jsPDF({ unit: "mm", format: [...paper], orientation });
        pdf.addImage(
          canvas.toDataURL("image/jpeg", 0.94),
          "JPEG",
          0,
          0,
          pageWidth,
          Math.min(pageHeight, ((end - top) * pageWidth) / width),
        );
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
      top = end;
    }
  }

  pdf?.save(filename);
};

export const downloadCertificatePdf = async (
  prefix: string,
  documentNumber: unknown,
  paper?: PdfPage["paper"],
) => {
  const documentElement = document.getElementById("mushak-document");
  if (!documentElement) throw new Error("The certificate is not ready.");
  const recipients = Array.from(
    documentElement.querySelectorAll<HTMLElement>(".auto-tds-paper"),
  );
  const elements = recipients.length ? recipients : [documentElement];
  const safeNumber = String(documentNumber ?? "").replace(
    /[^a-zA-Z0-9._-]+/g,
    "-",
  );
  const filename = safeNumber ? `${prefix}-${safeNumber}.pdf` : `${prefix}.pdf`;
  await downloadBrowserPdf(
    elements.map((element) => ({ element, paper })),
    filename,
  );
};

export const downloadTdsReturnPdf = async (document: Document) => {
  const pages = Array.from(
    document.querySelectorAll<HTMLElement>(".sheets > .sheet"),
    (element) => ({
      element,
      paper: element.classList.contains("landscape")
        ? landscapeSchedule
        : letter,
    }),
  );
  await downloadBrowserPdf(pages, "TDS-Return.pdf");
};
