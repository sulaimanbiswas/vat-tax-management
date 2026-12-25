import "server-only";
import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import type { TaxDocumentCertificate } from "@/modules/tax-document/tax-document.service";
import { generateSelectablePdf } from "./pdf.service";

export const renderTaxDocumentPdf = (
  id: string,
  document: TaxDocumentCertificate,
  externalShare = false,
  supplierCopy = false,
) => {
  const appUrl = ENV.APP_URL && URL.parse(ENV.APP_URL);
  if (
    !appUrl ||
    !["http:", "https:"].includes(appUrl.protocol) ||
    appUrl.username ||
    appUrl.password ||
    (ENV.NODE_ENV === "production" && appUrl.protocol !== "https:")
  ) {
    throw new ApiError(
      503,
      "PDF rendering requires a configured application origin.",
    );
  }
  const path =
    document.documentType === "tds-certificate"
      ? "/share/tds-certificate"
      : "/share/mushak/6.6";
  const url = new URL(path, appUrl.origin);
  url.searchParams.set("id", id);
  url.searchParams.set("pdf", supplierCopy ? "supplier" : "1");
  return generateSelectablePdf({
    url,
    dataPath: `/api/public/tax-document/${id}`,
    data: document,
    externalShare,
  });
};
