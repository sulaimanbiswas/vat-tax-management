"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  certificateFormat,
  certificateLayout,
} from "@/lib/certificate-settings";
import { Button } from "@/components/ui/button";
import { fetchPublicTaxDocumentById } from "@/services/tax-document.service";
import { downloadCertificatePdf } from "@/modules/pdf/browser-pdf";
import type { ITdsCertificateDetails } from "@/modules/tax-document/tax-document.interface";
import AutomaticCertificate from "./automatic-certificate";
import Image from "next/image";

const bn = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
function Certificate() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState(false);
  const result = useQuery({
    queryKey: ["tax-document", id],
    queryFn: () => fetchPublicTaxDocumentById(id),
    enabled: Boolean(id),
  });
  if (id && result.isLoading)
    return <p className="p-10 text-center">সনদপত্র লোড হচ্ছে…</p>;
  const doc = result.data?.data;
  if (
    !doc ||
    result.isError ||
    doc.documentType !== "tds-certificate" ||
    (!doc.tdsDetails && !doc.tdsRecipients?.length)
  )
    return (
      <div className="p-10 text-center">
        <p>সনদপত্র পাওয়া যায়নি।</p>
        <Link href="/tax-documents">Documents</Link>
      </div>
    );
  if (doc.tdsRecipients?.length) return <AutomaticCertificate doc={doc} />;
  const details: ITdsCertificateDetails = doc.tdsDetails!;
  const company = doc.companySnapshot;
  const layout = certificateLayout(company.printSettings);
  const { money, date, currency } = certificateFormat(company.fiscalSettings);
  const officer = {
    ...doc.issuerSnapshot,
    name: doc.issuerSnapshot?.name || company.authorizedOfficer.name,
    designation:
      doc.issuerSnapshot?.designation || company.authorizedOfficer.designation,
    phone: doc.issuerSnapshot?.phone || company.authorizedOfficer.mobile,
    email: doc.issuerSnapshot?.email || company.authorizedOfficer.email,
    signatureUrl: doc.issuerSnapshot?.signatureUrl || company.signatureUrl,
    sealUrl: doc.issuerSnapshot?.sealUrl || company.sealUrl,
  };
  const allocated = details.challans.reduce(
    (sum, row) => sum + row.certificateAmount,
    0,
  );
  const challanTotal = details.challans.reduce(
    (sum, row) => sum + row.totalAmount,
    0,
  );
  const print = async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(
        document.querySelectorAll<HTMLImageElement>("#mushak-document img"),
      ).map((img) => img.decode().catch(() => undefined)),
    );
    window.print();
  };
  return (
    <main className="tds-view">
      <style jsx global>{`
        .tds-view {
          min-height: 100vh;
          padding: 24px 12px 48px;
          background: #eef0f3;
          color: #111;
        }
        .tds-toolbar {
          max-width: ${layout.paper[0]}mm;
          margin: 0 auto 20px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        .tds-paper {
          box-sizing: border-box;
          width: ${layout.paper[0]}mm;
          max-width: 100%;
          min-height: ${layout.paper[1]}mm;
          margin: auto;
          padding: ${layout.padding || "10mm 12mm"};
          background: white;
          box-shadow: 0 4px 24px #0001;
          font-family: "Kalpurush", serif;
          font-size: 15px;
          line-height: 1.35;
        }
        .tds-paper h1,
        .tds-paper h2,
        .tds-paper p {
          margin: 0;
        }
        .tds-heading {
          text-align: center;
          margin-bottom: 4mm;
        }
        .tds-heading h1 {
          font-size: 19px;
          font-weight: 700;
        }
        .tds-heading h2 {
          font-size: 17px;
          font-weight: 700;
        }
        .tds-issuer {
          margin: 4mm 0 !important;
        }
        .tds-paper table {
          border-collapse: collapse;
          width: 100%;
          table-layout: fixed;
          margin: 3mm 0;
          break-inside: auto;
        }
        .tds-paper td,
        .tds-paper th {
          border: 1px solid #222;
          padding: 3px 5px;
          vertical-align: top;
          overflow-wrap: anywhere;
          font-weight: 400;
        }
        .tds-paper thead {
          display: table-header-group;
        }
        .tds-paper tr {
          break-inside: avoid;
        }
        .tds-paper th {
          text-align: center;
        }
        .tds-paper .amount {
          text-align: right;
        }
        .tds-section {
          margin-top: 2mm !important;
          break-after: avoid;
        }
        .tds-section + table {
          margin-top: 2mm;
        }
        .tds-columns td {
          text-align: center;
          padding: 3px;
        }
        .tds-challan-number {
          white-space: nowrap;
        }
        .tds-total td {
          font-weight: 700;
        }
        .tds-footnote {
          margin-top: 2mm !important;
          font-size: 14px;
        }
        .tds-certification {
          break-inside: auto;
          margin-top: 3mm;
        }
        .tds-signature-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 8mm;
          margin-top: 3mm;
          break-inside: avoid;
        }
        .tds-signature-grid p {
          margin-bottom: 1.5mm;
          overflow-wrap: anywhere;
        }
        .tds-signature {
          text-align: center;
        }
        .tds-signature p {
          margin-bottom: 1mm;
        }
        .tds-signature-images {
          height: 18mm;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 3mm;
        }
        .tds-signature-images img {
          max-width: 30mm;
          max-height: 17mm;
          object-fit: contain;
        }
        .tds-check {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 1px solid;
          text-align: center;
          line-height: 16px;
          margin: 0 6px;
          font-family: Arial, sans-serif;
          font-size: 12px;
        }
        @media (max-width: 640px) {
          .tds-paper {
            padding: 20px 12px;
            font-size: 12px;
          }
          .tds-paper td,
          .tds-paper th {
            padding: 4px;
          }
        }
        @page {
          size: ${layout.size};
          margin: 0;
        }
        @media print {
          html,
          body {
            background: white !important;
            margin: 0;
            padding: 0;
          }
          .tds-view {
            min-height: 0;
            padding: 0;
            background: white;
          }
          .tds-toolbar {
            display: none !important;
          }
          .tds-paper {
            width: ${layout.paper[0]}mm;
            max-width: none;
            min-height: 0;
            padding: ${layout.padding || "10mm 12mm"};
            margin: 0;
            box-shadow: none;
            font-size: 15px;
          }
          .tds-paper td,
          .tds-paper th {
            padding: 3px 5px;
          }
        }
      `}</style>
      <nav className="tds-toolbar" aria-label="Certificate actions">
        <Button asChild variant="outline">
          <Link href="/tax-documents">Documents</Link>
        </Button>
        <Button onClick={print}>Print</Button>
        <Button
          variant="outline"
          disabled={downloading}
          onClick={async () => {
            setDownloading(true);
            setNotice("Preparing PDF…");
            try {
              await downloadCertificatePdf(
                "TDS",
                doc.documentNumber,
                layout.paper,
              );
              setNotice("");
            } catch {
              setNotice("Could not download the PDF.");
            } finally {
              setDownloading(false);
            }
          }}
        >
          Download PDF
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            try {
              const url = new URL(window.location.href);
              url.searchParams.delete("pdf");
              await navigator.clipboard.writeText(url.toString());
              setNotice("Link copied");
            } catch {
              setNotice("Could not copy. Copy the address from your browser.");
            }
          }}
        >
          Copy link
        </Button>
        <span role="status">{notice}</span>
      </nav>
      <article id="mushak-document" className="tds-paper" lang="bn">
        <header className="tds-heading">
          <h1>তফসিল-৩</h1>
          <h2>[বিধি ১০ (৩) দ্রষ্টব্য]</h2>
          <h2>উৎসে কর কর্তনের বিস্তারিত</h2>
          <div className="tds-issuer">
            {company.companyLogoUrl && (
              <img
                src={company.companyLogoUrl}
                alt="Company logo"
                className="mx-auto mb-1 max-h-10 max-w-32 object-contain"
              />
            )}
            {company.printSettings?.showCopyLabel && <p>Office copy</p>}
            <strong>
              {[company.nameBangla, company.legalName]
                .filter(Boolean)
                .join(" / ")}
            </strong>
            <p>{company.address}</p>
            {Boolean(company.tin) && <p>TIN {String(company.tin)}</p>}
            {currency !== "BDT" && <p>{currency}</p>}
          </div>
          <h2>উৎসে কর কর্তন/সংগ্রহের সনদপত্র</h2>
        </header>
        <table aria-label="প্রাপকের বিবরণ">
          <colgroup>
            <col style={{ width: "9%" }} />
            <col style={{ width: "51%" }} />
            <col style={{ width: "40%" }} />
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={2}>নং: {doc.documentNumber}</td>
              <td>তারিখ: {date(doc.issueDate)}</td>
            </tr>
            <tr>
              <td>০১.</td>
              <td>যে ব্যক্তির নিকট হইতে কর কর্তন করা হইয়াছে তাহার নাম</td>
              <td>{details.recipientName}</td>
            </tr>
            <tr>
              <td>০২.</td>
              <td>ঠিকানা</td>
              <td>{details.recipientAddress}</td>
            </tr>
            <tr>
              <td>০৩.</td>
              <td>ব্যক্তির TIN আছে কিনা?</td>
              <td>
                হ্যাঁ{" "}
                <span className="tds-check">{details.hasTin ? "✓" : ""}</span>{" "}
                না{" "}
                <span className="tds-check">{!details.hasTin ? "✓" : ""}</span>
              </td>
            </tr>
            <tr>
              <td>০৪.</td>
              <td>TIN (যদি ৩নং প্রশ্নের উত্তর হ্যাঁ হয়)</td>
              <td>{details.hasTin ? details.recipientTin : "প্রযোজ্য নয়"}</td>
            </tr>
          </tbody>
        </table>
        <p className="tds-section">
          ০৫. কর সংগ্রহের বিবরণসমূহ (প্রয়োজন অনুযায়ী ছক সংযুক্ত করুন)
        </p>
        <table aria-label="কর সংগ্রহের বিবরণ">
          <colgroup>
            {[9, 16, 27, 10, 23, 15].map((width, i) => (
              <col key={i} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {[
                "ক্রমিক নম্বর",
                "সংগ্রহের তারিখ",
                "কর সংগ্রহের বিবরণ",
                "ধারা",
                "কর সংগ্রহের পরিমাণ (টাঃ)",
                "মন্তব্য",
              ].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
            <tr className="tds-columns">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <td key={n}>({bn(n)})</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.items.map((item, i) => (
              <tr key={i}>
                <td>{bn(i + 1)}।</td>
                <td>{date(details.deductionDate)}</td>
                <td>
                  {details.description}
                  <br />
                  ইনভয়েস: {String(item.invoiceNo || "—")}
                </td>
                <td>{details.section}</td>
                <td className="amount">{money(item.tdsAmount)}</td>
                <td>{details.remarks || "—"}</td>
              </tr>
            ))}
            <tr className="tds-total">
              <td colSpan={4}>মোট</td>
              <td className="amount">{money(doc.totals.tdsAmount)}</td>
              <td />
            </tr>
          </tbody>
        </table>
        <p className="tds-section">
          ০৬. সংগৃহীত কর সরকারি কোষাগারে পরিশোধ (প্রয়োজন অনুযায়ী ছক সংযুক্ত করুন)
        </p>
        <table aria-label="সরকারি কোষাগারে পরিশোধ">
          <colgroup>
            {[6, 20, 13, 22, 15, 16, 8].map((width, i) => (
              <col key={i} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {[
                "ক্রমিক নং",
                "চালান নম্বর*",
                "চালানের তারিখ",
                "ব্যাংকের নাম",
                "চালানে উল্লিখিত মোট পরিমাণ (টাঃ)",
                "সনদপত্র সংশ্লিষ্ট পরিমাণ (টাঃ)",
                "মন্তব্য",
              ].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
            <tr className="tds-columns">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <td key={n}>({bn(n)})</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {details.challans.map((row, i) => (
              <tr key={i}>
                <td>{bn(i + 1)}।</td>
                <td>
                  <span className="tds-challan-number">{row.number}</span>
                </td>
                <td>{date(row.date)}</td>
                <td>{row.bank}</td>
                <td className="amount">{money(row.totalAmount)}</td>
                <td className="amount">{money(row.certificateAmount)}</td>
                <td>{row.remarks || "—"}</td>
              </tr>
            ))}
            <tr className="tds-total">
              <td colSpan={4}>মোট</td>
              <td className="amount">{money(challanTotal)}</td>
              <td className="amount">{money(allocated)}</td>
              <td />
            </tr>
            <tr>
              <td colSpan={7}>কথায়: {details.amountInWords}</td>
            </tr>
          </tbody>
        </table>
        <p className="tds-footnote">
          * যদি জাতীয় রাজস্ব বোর্ডের সুনির্দিষ্ট নির্দেশনা অনুযায়ী অন্য কোনো মাধ্যমে অর্থ
          পরিশোধ করা হয় তাহলে সংশ্লিষ্ট মাধ্যমের তথ্যাদি প্রদান করিতে হইবে।
        </p>
        <section className="tds-certification">
          <p>উপরে প্রদত্ত তথ্যাদি সঠিক এবং সম্পূর্ণ, এই মর্মে প্রত্যায়িত করিলাম।</p>
          <div className="tds-signature-grid">
            <div>
              <p>সনদপত্র ইস্যুকারী ব্যক্তির নাম: {officer?.name}</p>
              <p>পদবী: {officer?.designation}</p>
              <p>উইথহোল্ডার আইডেন্টিফিকেশন নম্বর: {officer?.withholdingId}</p>
              <p>
                ফোন ও ই-মেইল:{" "}
                {[officer?.phone, officer?.email].filter(Boolean).join(" / ") ||
                  "—"}
              </p>
            </div>
            <div className="tds-signature">
              <div className="tds-signature-images">
                {officer?.signatureUrl && (
                  <Image
                    src={officer?.signatureUrl}
                    loading="eager"
                    alt="স্বাক্ষর"
                    width={100}
                    height={50}
                  />
                )}
                {officer?.sealUrl && (
                  <Image
                    src={officer?.sealUrl}
                    loading="eager"
                    alt="সিল"
                    width={100}
                    height={50}
                  />
                )}
              </div>
              <p>স্বাক্ষর এবং সিল</p>
              <p>তারিখ: {date(doc.issueDate)}</p>
            </div>
          </div>
        </section>
        {Boolean(company.footerNote) && (
          <p className="mt-3 text-center">{String(company.footerNote)}</p>
        )}
      </article>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Certificate />
    </Suspense>
  );
}
