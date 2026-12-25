"use client";

import {
  fitsPaper,
  paperSizes,
  tdsReturnPapers,
  type DocumentOutputOptions,
} from "@/lib/paper-sizes";

import {
  documentPageLayout,
  documentPrintPageRules,
} from "./document-page-layout";

export async function prepareDocumentOutput(
  source: Document,
  options: DocumentOutputOptions,
) {
  const root = source.getElementById("mushak-document");
  const view = source.defaultView;
  if (!root || !view) throw new Error("The document is not ready.");

  const fixedLayout = root.classList.contains("sheets");
  const children = root.querySelectorAll<HTMLElement>(
    fixedLayout ? ":scope > .sheet" : ":scope > .auto-tds-paper",
  );
  const elements = children.length ? Array.from(children) : [root];
  await source.fonts.ready;
  await Promise.all(
    Array.from(root.querySelectorAll("img"), (image) =>
      image.decode().catch(() => undefined),
    ),
  );

  const pages = elements.map((element) => {
    const paper =
      options.paper ||
      (fixedLayout
        ? tdsReturnPapers[
            element.classList.contains("landscape") ? "landscape" : "portrait"
          ]
        : paperSizes.A4);
    if (!fitsPaper(paper, options.margins))
      throw new Error("The margins leave too little room on this paper.");
    const fixedSize = fixedLayout
      ? { width: element.offsetWidth, height: element.offsetHeight }
      : undefined;
    if (fixedSize && (!fixedSize.width || !fixedSize.height))
      throw new Error("The document is not visible.");
    return {
      element,
      paper,
      ...documentPageLayout(paper, options.margins, fixedSize),
    };
  });

  const rules = pages.map(
    ({ width, height }, index) => `
      [data-output-page="${index}"] {
        width: ${width}px !important;
        height: ${height ? `${height}px` : "auto"} !important;
        min-height: 0 !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        display: block !important;
      }
    `,
  );
  const style = source.createElement("style");
  style.textContent = `
    ${rules.join("\n")}
    #mushak-document.sheets:has(> [data-output-page]) { overflow: visible; }
    [data-output-page] .sheet-content { width: 100% !important; zoom: 1 !important; }
  `;
  source.head.append(style);
  pages.forEach(({ element, width }, index) => {
    element.dataset.outputPage = String(index);
    if (!fixedLayout && width < 560) element.dataset.outputCompact = "";
  });

  // Read styles before changing any font size so descendants do not inherit a second adjustment.
  const fonts =
    options.fontScale === 100
      ? []
      : elements.flatMap((element) =>
          [
            element,
            ...Array.from(element.querySelectorAll<HTMLElement>("*")),
          ].map((node) => ({
            node,
            size: parseFloat(view.getComputedStyle(node).fontSize),
            original: node.style.getPropertyValue("font-size"),
            priority: node.style.getPropertyPriority("font-size"),
          })),
        );
  for (const font of fonts) {
    if (Number.isFinite(font.size))
      font.node.style.setProperty(
        "font-size",
        `${(font.size * options.fontScale) / 100}px`,
        "important",
      );
  }

  const restore = () => {
    style.remove();
    elements.forEach((element) => {
      delete element.dataset.outputPage;
      delete element.dataset.outputCompact;
    });
    for (const { node, original, priority } of fonts) {
      if (original) node.style.setProperty("font-size", original, priority);
      else node.style.removeProperty("font-size");
    }
  };

  return { pages, view, restore };
}

export async function printDocument(
  source: Document,
  options: DocumentOutputOptions,
) {
  const { pages, view, restore } = await prepareDocumentOutput(source, options);
  const printStyle = source.createElement("style");
  printStyle.media = "print";
  printStyle.textContent = `
    ${documentPrintPageRules(pages, options.margins)}
    html:root, body:has(#mushak-document) {
      display: block !important;
      width: auto !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
    }
    body :has(#mushak-document) {
      display: block !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
    }
    body > :not(style, #mushak-document, :has(#mushak-document)),
    body :has(#mushak-document) > :not(style, #mushak-document, :has(#mushak-document)) {
      display: none !important;
    }
    #mushak-document.sheets { min-height: 0 !important; overflow: visible !important; padding: 0 !important; }
    [data-output-page] {
      position: relative;
      print-color-adjust: exact;
      margin-inline: auto !important;
      break-after: auto !important;
    }
    [data-output-page="0"] { break-before: auto !important; }
    [data-output-page] + [data-output-page] { break-before: page !important; }
    [data-output-page] thead { display: table-header-group; }
    [data-output-page] tr, [data-output-page] header { break-inside: avoid; }
  `;
  source.body.append(printStyle);
  try {
    await new Promise<void>((resolve, reject) => {
      const onPrint = () => resolve();
      view.addEventListener("afterprint", onPrint, { once: true });
      try {
        view.print();
      } catch (error) {
        view.removeEventListener("afterprint", onPrint);
        reject(error);
      }
    });
  } finally {
    printStyle.remove();
    restore();
  }
}
