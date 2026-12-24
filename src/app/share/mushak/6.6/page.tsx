"use client";

import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  certificateFormat,
  certificateLayout,
} from "@/lib/certificate-settings";
import { ArrowLeft, Copy, Download, Loader2, Printer } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fetchPublicTaxDocumentById } from "@/services/tax-document.service";
import { downloadCertificatePdf } from "@/modules/pdf/browser-pdf";
import type { ChallanSnapshot } from "@/modules/challan/challan-snapshot";

const formatBin = (value: unknown) => {
  const digits = String(value || "")
    .replace(/\D/g, "")
    .slice(0, 13);
  if (!digits) return "—";
  if (digits.length <= 9) return digits;
  return `${digits.slice(0, 9)}-${digits.slice(9)}`;
};

function Mushak66Document() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id") || "";
  const [downloading, setDownloading] = useState(false);
  const {
    data: response,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tax-document", id],
    queryFn: () => fetchPublicTaxDocumentById(id),
    enabled: Boolean(id),
  });
  const taxDocument: any = response?.data;

  if (isLoading)
    return (
      <div className="flex min-h-screen items-center justify-center gap-3">
        <Loader2 className="text-primary size-7 animate-spin" /> Saved
        certificate is loading...
      </div>
    );
  if (isError || !taxDocument || taxDocument.documentType !== "mushak-6.6")
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-destructive font-medium">
          The requested Mushak 6.6 could not be found or accessed.
        </p>
        <Button variant="outline" onClick={() => router.push("/tax-documents")}>
          Documents
        </Button>
      </div>
    );

  const company = taxDocument.companySnapshot || {};
  const items = taxDocument.items || [];
  const printSettings = company.printSettings || {};
  const governmentLogo = company.governmentLogoUrl;
  const layout = certificateLayout(printSettings);
  const { date, money, currency } = certificateFormat(
    company.fiscalSettings,
    "en-BD",
  );
  const currencyLabel = currency === "BDT" ? "টাকা" : currency;
  const binDigits = String(company.bin || "")
    .replace(/\D/g, "")
    .slice(0, 13)
    .padEnd(13, " ")
    .split("");
  const binRegistrationDigits = binDigits.slice(0, 9);
  const binBranchDigits = binDigits.slice(9, 13);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Certificate link copied");
  };

  const printDocument = async () => {
    const browserDocument = globalThis.document;
    const fontSet = browserDocument?.fonts;

    if (fontSet?.load) {
      try {
        await fontSet.load('16px "Kalpurush"');
        await fontSet.ready;
      } catch {
        // Printing still works in browsers without a fully supported FontFaceSet.
      }
    }

    const images = Array.from(
      browserDocument?.querySelectorAll<HTMLImageElement>(
        "#mushak-document img",
      ) || [],
    );
    await Promise.all(
      images.map(
        (image) =>
          new Promise<void>((resolve) => {
            if (image.complete) {
              resolve();
              return;
            }
            image.addEventListener("load", () => resolve(), { once: true });
            image.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    );

    window.print();
  };

  return (
    <main className="min-h-screen bg-slate-100 px-3 py-6 text-black print:bg-white print:p-0">
      <style>{`
        .m66-sheet {
          width: ${layout.paper[0]}mm;
          min-height: ${layout.paper[1]}mm;
          padding: ${layout.padding || "16mm 18mm 14mm"};
          box-sizing: border-box;
          background: white;
          color: #111;
          font-family: "Kalpurush", serif;
          font-size: 13.5px;
          line-height: 1.34;
          display: flex;
          flex-direction: column;
        }
        .m66-header {
          display: grid;
          grid-template-columns: 28mm 1fr 31mm;
          align-items: start;
          min-height: 24mm;
        }
        .m66-emblem {
          width: 18mm;
          height: 18mm;
          margin-top: 5.5mm;
          object-fit: contain;
          // filter: grayscale(1) contrast(1.08);
        }
        .m66-government { text-align: center; padding-top: 0.5mm; }
        .m66-government h2 { font-size: 16px; font-weight: 700; line-height: 1.2; }
        .m66-government h3 { font-size: 15px; font-weight: 700; line-height: 1.2; }
        .m66-tag {
          justify-self: end;
          min-width: 29mm;
          border: 1px solid #111;
          padding: 1.5mm 2mm 1mm;
          text-align: center;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.15;
        }
        .m66-title { margin-top: 6mm; text-align: center; }
        .m66-title h1 { font-size: 17px; font-weight: 700; line-height: 1.15; }
        .m66-title p { margin-top: 1mm; font-size: 14px; }
        .m66-identity { margin-top: 7mm; }
        .m66-data-line {
          display: flex;
          align-items: flex-end;
          min-height: 6mm;
          white-space: nowrap;
        }
        .m66-data-label { flex: 0 0 auto; font-weight: 600; }
        .m66-dots {
          min-width: 0;
          flex: 1;
          margin-left: 1.5mm;
          border-bottom: 1px dotted #111;
          padding: 0 1.5mm 0.4mm;
          line-height: 1.1;
          white-space: normal;
        }
        .m66-bin-row { display: flex; align-items: center; min-height: 7mm; }
        .m66-bin-boxes { display: inline-flex; margin-left: 1.5mm; }
        .m66-bin-group { display: inline-flex; }
        .m66-bin-separator {
          width: 4.5mm;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: Arial, sans-serif;
          font-size: 12px;
        }
        .m66-bin-box {
          width: 5.35mm;
          height: 6.3mm;
          border: 1px solid #111;
          border-right: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: "Kalpurush", serif;
          font-size: 12px;
          line-height: 1;
        }
        .m66-bin-group .m66-bin-box:last-child { border-right: 1px solid #111; }
        .m66-certificate-row {
          display: grid;
          grid-template-columns: 1fr 0.82fr;
          gap: 9mm;
          margin-top: 8mm;
        }
        .m66-declaration {
          margin: 5mm 0 2.5mm;
          text-align: justify;
          font-size: 13.5px;
          line-height: 1.45;
        }
        .m66-note-marker {
          display: inline-block;
          margin: 0 0.25mm;
          font-size: 0.68em;
          line-height: 0;
          vertical-align: super;
          font-weight: 400;
        }
        .m66-table { width: 100%; table-layout: fixed; border-collapse: collapse; }
        .m66-table th, .m66-table td {
          border: 1px solid #111;
          padding: 1mm 0.8mm;
          vertical-align: middle;
          line-height: 1.15;
        }
        .m66-table th { text-align: center; font-weight: 600; }
        .m66-table td { min-height: 7mm; }
        .m66-column-numbers th { padding: 0.45mm; font-weight: 400; }
        .m66-bin-value {
          white-space: nowrap;
          font-family: Arial, sans-serif;
          font-size: 10.5px;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.1mm;
        }
        .m66-signatory {
          width: 92mm;
          margin-top: 16mm;
          font-size: 13.5px;
          break-inside: avoid;
        }
        .m66-signatory-title { font-weight: 600; }
        .m66-signatory-fields {
          display: grid;
          grid-template-columns: 7mm 50mm 50mm;
          grid-template-rows: 19mm 7mm;
          column-gap: 2mm;
          margin-top: 1.5mm;
        }
        .m66-signature-label {
          grid-column: 1;
          grid-row: 1;
          align-self: end;
          padding-bottom: 0.5mm;
        }
        .m66-signature-line {
          grid-column: 2;
          grid-row: 1;
          min-width: 0;
          display: flex;
          align-items: flex-end;
          border-bottom: 1px dotted #111;
          padding: 0 1mm 0.5mm;
        }
        .m66-signature-image {
          display: block;
          max-width: 47mm;
          max-height: 17mm;
          object-fit: contain;
          object-position: left bottom;
        }
        .m66-seal-slot {
          grid-column: 3;
          grid-row: 1 / span 2;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .m66-seal-image {
          display: block;
          max-width: 20mm;
          max-height: 20mm;
          object-fit: contain;
        }
        .m66-name-label {
          grid-column: 1;
          grid-row: 2;
          align-self: end;
          padding-bottom: 0.5mm;
        }
        .m66-name-line {
          grid-column: 2;
          grid-row: 2;
          min-width: 0;
          border-bottom: 1px dotted #111;
          padding: 7px 1mm 0.5mm;
        }
        .m66-bottom-notes {
          margin-top: auto;
          padding-top: 9mm;
          font-size: 11.5px;
          line-height: 1.55;
          break-inside: avoid;
        }
        .m66-note-rule { width: 64mm; border-top: 1px solid #111; margin-bottom: 2mm; }
        .m66-custom-note { margin-bottom: 2mm; text-align: left; }
        @media screen {
          .m66-sheet { box-shadow: 0 10px 32px rgba(15, 23, 42, 0.12); }
        }
        @media print {
          @page { size: ${layout.size}; margin: 0; }
          html, body { width: ${layout.paper[0]}mm; margin: 0 !important; padding: 0 !important; background: white !important; }
          .m66-sheet {
            width: ${layout.paper[0]}mm;
            min-height: ${layout.paper[1]}mm;
            box-shadow: none;
            padding: ${layout.padding || "16mm 18mm 14mm"};
          }
          .m66-table thead { display: table-header-group; }
          .m66-table tr { break-inside: avoid; }
        }
      `}</style>
      <div
        className="mx-auto mb-4 flex w-full items-center justify-between print:hidden"
        style={{ maxWidth: `${layout.paper[0]}mm` }}
      >
        <Button variant="outline" onClick={() => router.push("/tax-documents")}>
          <ArrowLeft className="mr-2 size-4" /> Documents
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyLink}>
            <Copy className="mr-2 size-4" /> Copy link
          </Button>
          <Button onClick={printDocument}>
            <Printer className="mr-2 size-4" /> Print
          </Button>
          <Button
            variant="secondary"
            disabled={downloading}
            onClick={async () => {
              setDownloading(true);
              try {
                await downloadCertificatePdf(
                  "Mushak-6.6",
                  taxDocument.documentNumber,
                  layout.paper,
                );
              } catch {
                toast.error("Could not download the PDF.");
              } finally {
                setDownloading(false);
              }
            }}
          >
            <Download className="mr-2 size-4" />{" "}
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </Button>
        </div>
      </div>

      <article className="m66-sheet mx-auto" id="mushak-document">
        <header className="m66-header">
          <div>
            {governmentLogo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={governmentLogo}
                alt="বাংলাদেশ সরকারের প্রতীক"
                className="m66-emblem"
              />
            )}
          </div>
          <div className="m66-government">
            <h2>গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</h2>
            <h3>জাতীয় রাজস্ব বোর্ড</h3>
          </div>
          <div className="m66-tag">
            মূসক-৬.৬
            {printSettings.showCopyLabel && (
              <span className="mt-1 block border-t border-black pt-1 text-[9px] font-normal">
                অফিস কপি
              </span>
            )}
          </div>
        </header>

        <div className="m66-title">
          <h1>উৎসে কর কর্তন সনদপত্র</h1>
          <p>[বিধি ৪০ এর উপ-বিধি (১) এর দফা (চ) দ্রষ্টব্য]</p>
        </div>

        <section className="m66-identity">
          <div className="m66-data-line">
            <span className="m66-data-label">উৎসে কর কর্তনকারী সত্তার নাম:</span>
            <span className="m66-dots">
              {[company.nameBangla, company.legalName]
                .filter(Boolean)
                .join(" / ")}
            </span>
          </div>
          <div className="m66-data-line">
            <span className="m66-data-label">
              উৎসে কর কর্তনকারী সত্তার ঠিকানা:
            </span>
            <span className="m66-dots">{company.address || ""}</span>
          </div>
          <div className="m66-bin-row">
            <span className="m66-data-label">
              উৎসে কর কর্তনকারী সত্তার বিআইএন (প্রযোজ্য ক্ষেত্রে):
            </span>
            <span
              className="m66-bin-boxes m66-dots"
              aria-label={company.bin || ""}
            >
              <span className="m66-bin-group">
                {binRegistrationDigits.map((digit, index) => (
                  <span className="" key={`registration-${index}`}>
                    {digit}
                  </span>
                ))}
              </span>
              <span className="m66-bin-separator" aria-hidden="true">
                -
              </span>
              <span className="m66-bin-group">
                {binBranchDigits.map((digit, index) => (
                  <span className="" key={`branch-${index}`}>
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          </div>
          <div className="m66-certificate-row">
            <div className="m66-data-line">
              <span className="m66-data-label">উৎসে কর কর্তন সনদপত্র নং:</span>
              <span className="m66-dots">{taxDocument.documentNumber}</span>
            </div>
            <div className="m66-data-line">
              <span className="m66-data-label">জারির তারিখ:</span>
              <span className="m66-dots">{date(taxDocument.issueDate)}</span>
            </div>
          </div>
        </section>

        <p className="m66-declaration">
          এই মর্মে প্রত্যয়ন করা যাইতেছে যে, আইনের ধারা ৪৯ অনুযায়ী উৎসে কর কর্তনযোগ্য
          সরবরাহ হইতে প্রযোজ্য মূল্য সংযোজন কর বাবদ উৎসে কর কর্তন করা হইল। কর্তনকৃত মূল্য
          সংযোজন করের অর্থ
          <sup className="m66-note-marker">১</sup>[বুক ট্রান্সফার/ট্রেজারি চালানের]
          মাধ্যমে সরকারি কোষাগারে জমা প্রদান করা হইয়াছে। কপি এতদসঙ্গে সংযুক্ত করা হইল
          (প্রযোজ্য ক্ষেত্রে)।
        </p>

        <table className="m66-table">
          <colgroup>
            <col style={{ width: "8%" }} />
            <col style={{ width: "17%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "11%" }} />
          </colgroup>
          <thead>
            <tr>
              <th rowSpan={2}>
                ক্রমিক
                <br /> নং
              </th>
              <th colSpan={2}>সরবরাহকারীর</th>
              <th colSpan={2}>সংশ্লিষ্ট কর চালানপত্র</th>
              <th rowSpan={2}>
                মোট <sup className="m66-note-marker">২</sup>[পণ]
                <sup className="m66-note-marker">৩</sup>
                <br /> ({currencyLabel})
              </th>
              <th rowSpan={2}>
                মূসকের পরিমাণ
                <br /> ({currencyLabel})
              </th>
              <th rowSpan={2}>
                উৎসে কর্তনকৃত
                <br /> মূসকের পরিমাণ
                <br /> ({currencyLabel})
              </th>
            </tr>
            <tr>
              <th>নাম</th>
              <th>বিআইএন</th>
              <th>নম্বর</th>
              <th>
                ইস্যুর
                <br /> তারিখ
              </th>
            </tr>
            <tr className="m66-column-numbers">
              <th>(১)</th>
              <th>(২)</th>
              <th>(৩)</th>
              <th>(৪)</th>
              <th>(৫)</th>
              <th>(৬)</th>
              <th>(৭)</th>
              <th>(৮)</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item: any, index: number) => (
              <tr key={item.sourceRecordId || index}>
                <td className="text-center">{index + 1}</td>
                <td>{item.supplierName}</td>
                <td className="m66-bin-value text-center">
                  {formatBin(item.supplierBinNumber)}
                </td>
                <td className="text-center">
                  {item.mushak63No || item.invoiceNo || "—"}
                </td>
                <td className="text-center">
                  {item.mushak63Date
                    ? date(item.mushak63Date)
                    : item.invoiceDate
                      ? date(item.invoiceDate)
                      : "—"}
                </td>
                <td className="text-right">{money(item.invoiceAmount)}</td>
                <td className="text-right">{money(item.vatAmount)}</td>
                <td className="text-right">{money(item.vdsAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {taxDocument.challanSnapshots?.length > 0 && (
          <section style={{ marginTop: "8mm" }}>
            <p>সংযুক্তি: সরকারি কোষাগারে জমার বিবরণ</p>
            <table className="m66-table" aria-label="চালানের বিবরণ">
              <thead>
                <tr>
                  <th>চালান নম্বর</th>
                  <th>তারিখ</th>
                  <th>ব্যাংক / শাখা</th>
                  <th>চালানের মোট {currencyLabel}</th>
                  <th>সংশ্লিষ্ট {currencyLabel}</th>
                </tr>
              </thead>
              <tbody>
                {taxDocument.challanSnapshots.map(
                  (challan: ChallanSnapshot) => (
                    <tr key={`${challan.number}-${challan.date}`}>
                      <td>{challan.number}</td>
                      <td>{challan.date}</td>
                      <td>
                        {[challan.bank, challan.branch]
                          .filter(Boolean)
                          .join(", ")}
                      </td>
                      <td>{money(challan.totalAmount)}</td>
                      <td>{money(challan.certificateAmount)}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </section>
        )}
        <section className="m66-signatory">
          <p className="m66-signatory-title">ক্ষমতাপ্রাপ্ত কর্মকর্তার-</p>
          <div className="m66-signatory-fields">
            <span className="m66-signature-label">স্বাক্ষর:</span>
            <span className="m66-signature-line">
              {company.signatureUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={company.signatureUrl}
                  alt="ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষর"
                  className="m66-signature-image"
                />
              )}
            </span>
            <span className="m66-seal-slot">
              {company.sealUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={company.sealUrl}
                  alt="অফিসিয়াল সিল"
                  className="m66-seal-image"
                />
              )}
            </span>
            <span className="m66-name-label">নাম:</span>
            <span className="m66-name-line">
              {company.authorizedOfficer?.name || ""}
            </span>
          </div>
        </section>

        <footer className="m66-bottom-notes">
          <div className="m66-note-rule" />
          {company.footerNote && (
            <p className="m66-custom-note">{company.footerNote}</p>
          )}
          <p>
            <sup className="m66-note-marker">১</sup> মূসক এসআরও নং-১৭৪, তারিখ:
            ০১/০৬/২০২২
          </p>
          <p>
            <sup className="m66-note-marker">২</sup> মূসক এসআরও নং-১৭৪, তারিখ:
            ০১/০৬/২০২২
          </p>
          <p>
            <sup className="m66-note-marker">৩</sup> মূসক ও সম্পূরক শুল্ক (যদি থাকে)
            সহ মূল্য।
          </p>
        </footer>
      </article>
    </main>
  );
}

export default function Mushak66Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="size-7 animate-spin" />
        </div>
      }
    >
      <Mushak66Document />
    </Suspense>
  );
}
