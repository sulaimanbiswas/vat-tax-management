"use client";

import { useState } from "react";
import Link from "next/link";
import {
  certificateFormat,
  certificateLayout,
} from "@/lib/certificate-settings";
import { Button } from "@/components/ui/button";
import { banglaMoneyWords } from "@/lib/bangla-money-words";
import type { TaxDocumentCertificate } from "@/modules/tax-document/tax-document.service";
import { downloadCertificatePdf } from "@/modules/pdf/browser-pdf";
import {
  formatCertificateNumber as bn,
  isCertificateNumber,
} from "@/lib/certificate-number";

export default function AutomaticCertificate({
  doc,
}: {
  doc: TaxDocumentCertificate;
}) {
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState(false);
  const recipients = (doc.tdsRecipients || [])
    .map((recipient) => {
      const items = recipient.items.filter(
        (item) => item.sourceStatus === "finalized",
      );
      return {
        ...recipient,
        items,
        total: Number(
          items.reduce((sum, item) => sum + item.amount, 0).toFixed(2),
        ),
      };
    })
    .filter((recipient) => recipient.items.length > 0);
  const company = doc.companySnapshot;
  const layout = certificateLayout(company.printSettings);
  const { money, date, currency } = certificateFormat(company.fiscalSettings);
  const amountInWords = (amount: number) =>
    currency === "BDT"
      ? banglaMoneyWords(amount)
      : `${money(amount)} ${currency}`;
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
  return (
    <main className="auto-tds-view">
      <style jsx global>{`
        .auto-tds-view {
          padding: 24px 12px 48px;
          min-height: 100vh;
          background: #eef0f3;
          color: #111;
        }
        .auto-tds-toolbar {
          max-width: ${layout.paper[0]}mm;
          margin: 0 auto 20px;
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          align-items: center;
        }
        .auto-tds-paper {
          box-sizing: border-box;
          width: ${layout.paper[0]}mm;
          max-width: 100%;
          min-height: ${layout.paper[1]}mm;
          padding: ${layout.padding || "10mm 12mm"};
          margin: 0 auto 24px;
          background: white;
          box-shadow: 0 4px 24px #0001;
          font-family: "Kalpurush", serif;
          font-size: 15px;
          line-height: 1.35;
        }
        .auto-tds-paper header {
          text-align: center;
          margin-bottom: 4mm;
        }
        .auto-tds-paper h1,
        .auto-tds-paper h2,
        .auto-tds-paper p {
          margin: 0;
        }
        .auto-tds-paper h1 {
          font-size: 20px;
          font-weight: bold;
        }
        .auto-tds-paper h2 {
          font-size: 17px;
          font-weight: bold;
        }
        .auto-tds-issuer {
          margin: 0;
        }
        .auto-tds-paper table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          margin: 3mm 0;
          break-inside: auto;
        }
        .auto-tds-paper td,
        .auto-tds-paper th {
          border: 1px solid #222;
          padding: 3px 5px;
          vertical-align: top;
          overflow-wrap: anywhere;
        }
        .auto-tds-paper th {
          text-align: center;
          font-weight: normal;
        }
        .auto-tds-paper thead {
          display: table-header-group;
        }
        .auto-tds-paper tr {
          break-inside: avoid;
        }
        .auto-tds-section {
          margin-top: 2mm !important;
          break-after: avoid;
        }
        .auto-tds-section + table {
          margin-top: 2mm;
        }
        .auto-tds-money {
          text-align: right;
        }
        .auto-tds-check {
          display: inline-block;
          border: 1px solid;
          width: 16px;
          height: 16px;
          line-height: 16px;
          text-align: center;
          margin: 0 6px;
          font-family: Arial, sans-serif;
          font-size: 12px;
        }
        .auto-tds-note {
          font-size: 14px;
          margin-top: 2mm !important;
        }
        .auto-tds-column-numbers {
          text-align: center;
        }
        .auto-tds-payment {
          break-inside: auto;
        }
        .auto-tds-challan-number {
          white-space: nowrap;
        }
        .auto-tds-certification {
          margin-top: 3mm;
          break-inside: auto;
        }
        .auto-tds-signature-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 8mm;
          margin-top: 3mm;
          break-inside: avoid;
        }
        .auto-tds-signature-grid p {
          margin-bottom: 1.5mm;
          overflow-wrap: anywhere;
        }
        .auto-tds-signature {
          text-align: center;
        }
        .auto-tds-signature p {
          margin-bottom: 1mm;
        }
        .auto-tds-signature-images {
          height: 18mm;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 3mm;
        }
        .auto-tds-signature-images img {
          max-width: 30mm;
          max-height: 17mm;
          object-fit: contain;
        }
        @page {
          size: ${layout.size};
          margin: 0;
        }
        @media (max-width: 640px) {
          .auto-tds-paper {
            padding: 20px 12px;
            font-size: 12px;
          }
          .auto-tds-paper td,
          .auto-tds-paper th {
            padding: 4px;
          }
        }
        @media print {
          html,
          body {
            background: white !important;
            margin: 0;
            padding: 0;
          }
          .auto-tds-view {
            min-height: 0;
            padding: 0;
            background: white;
          }
          .auto-tds-toolbar {
            display: none !important;
          }
          .auto-tds-paper {
            width: ${layout.paper[0]}mm;
            max-width: none;
            min-height: 0;
            margin: 0;
            padding: ${layout.padding || "10mm 12mm"};
            box-shadow: none;
            font-size: 15px;
          }
          .auto-tds-paper + .auto-tds-paper {
            break-before: page;
          }
          .auto-tds-paper td,
          .auto-tds-paper th {
            padding: 3px 5px;
          }
        }
      `}</style>
      <nav className="auto-tds-toolbar" aria-label="Certificate actions">
        <Button asChild variant="outline">
          <Link href="/tax-documents">Documents</Link>
        </Button>
        <Button
          onClick={async () => {
            await document.fonts.ready;
            await Promise.all(
              Array.from(
                document.querySelectorAll<HTMLImageElement>(
                  "#mushak-document img",
                ),
              ).map((img) => img.decode().catch(() => undefined)),
            );
            window.print();
          }}
        >
          Print
        </Button>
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
              setNotice("Copy the link from your browser address bar.");
            }
          }}
        >
          Copy link
        </Button>
        <span role="status">{notice}</span>
      </nav>
      <div id="mushak-document">
        {recipients.map((recipient, index) => (
          <article
            key={`${recipient.name}-${index}`}
            className="auto-tds-paper"
            lang="bn"
          >
            <header>
              <h1>তফসিল-৩</h1>
              <h2>[বিধি ১০ (৩) দ্রষ্টব্য]</h2>
              <h2>উৎসে কর কর্তনের বিস্তারিত</h2>
              <div className="auto-tds-issuer">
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
                <col style={{ width: "49%" }} />
                <col style={{ width: "42%" }} />
              </colgroup>
              <tbody>
                <tr>
                  <td colSpan={2}>
                    নং: {doc.documentNumber}
                    {recipients.length > 1 ? ` · অংশ ${bn(index + 1)}` : ""}
                  </td>
                  <td>তারিখ: {date(doc.issueDate)}</td>
                </tr>
                <tr>
                  <td>০১.</td>
                  <td>যে ব্যক্তির নিকট হইতে কর কর্তন করা হইয়াছে তাহার নাম</td>
                  <td>{recipient.name || "তথ্য সংরক্ষিত নেই"}</td>
                </tr>
                <tr>
                  <td>০২.</td>
                  <td>ঠিকানা</td>
                  <td>{recipient.address || "তথ্য সংরক্ষিত নেই"}</td>
                </tr>
                <tr>
                  <td>০৩.</td>
                  <td>ব্যক্তির TIN আছে কিনা?</td>
                  <td>
                    {recipient.tin ? (
                      <>
                        হ্যাঁ <span className="auto-tds-check">✓</span> না{" "}
                        <span className="auto-tds-check" />
                      </>
                    ) : (
                      <>
                        হ্যাঁ <span className="auto-tds-check" /> না{" "}
                        <span className="auto-tds-check">✓</span>
                      </>
                    )}
                  </td>
                </tr>
                <tr>
                  <td>০৪.</td>
                  <td>TIN (যদি ৩নং প্রশ্নের উত্তর হ্যাঁ হয়)</td>
                  <td>{recipient.tin || "—"}</td>
                </tr>
              </tbody>
            </table>
            <p className="auto-tds-section">
              ০৫. কর সংগ্রহের বিবরণসমূহ (প্রয়োজন অনুযায়ী ছক সংযুক্ত করুন)
            </p>
            <table aria-label="কর সংগ্রহের বিবরণ">
              <colgroup>
                {[9, 16, 31, 10, 21, 13].map((width, i) => (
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
                <tr className="auto-tds-column-numbers">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <td key={n}>({bn(n)})</td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recipient.items.map((item, i) => (
                  <tr key={`${item.invoiceNo}-${i}`}>
                    <td>{bn(i + 1)}।</td>
                    <td>{date(item.deductionDate)}</td>
                    <td>
                      {item.description || "—"}
                      <br />
                      ইনভয়েস: {item.invoiceNo || "—"}
                      <br />
                      ইনভয়েসের তারিখ: {date(item.invoiceDate)}
                      {item.serviceCode && (
                        <>
                          <br />
                          সেবা কোড: {item.serviceCode}
                        </>
                      )}
                      {isCertificateNumber(item.taxRate) && (
                        <>
                          <br />
                          করহার: {bn(item.taxRate)}%
                        </>
                      )}
                    </td>
                    <td>{item.section || "—"}</td>
                    <td className="auto-tds-money">{money(item.amount)}</td>
                    <td>
                      {item.sourceStatus === "draft"
                        ? "খসড়া"
                        : item.sourceStatus === "cancelled"
                          ? "বাতিল"
                          : item.sourceStatus === "finalized"
                            ? ""
                            : "—"}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={4}>
                    <strong>মোট</strong>
                  </td>
                  <td className="auto-tds-money">
                    <strong>{money(recipient.total)}</strong>
                  </td>
                  <td />
                </tr>
              </tbody>
            </table>
            <section className="auto-tds-payment">
              <p className="auto-tds-section">
                ০৬. সংগৃহীত কর সরকারি কোষাগারে পরিশোধ (প্রয়োজন অনুযায়ী ছক সংযুক্ত
                করুন)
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
                      "ক্রমিক নং-",
                      "চালান নম্বর*",
                      "চালানের তারিখ",
                      "ব্যাংকের নাম",
                      "চালানে উল্লিখিত মোট পরিমাণ (টাঃ)",
                      "সনদপত্রে সংশ্লিষ্ট পরিমাণ (টাঃ)",
                      "মন্তব্য",
                    ].map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                  <tr className="auto-tds-column-numbers">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <td key={n}>({bn(n)})</td>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(recipient.challans || []).map((challan, i) => (
                    <tr key={`${challan.number}-${i}`}>
                      <td>{bn(i + 1)}।</td>
                      <td>
                        <span className="auto-tds-challan-number">
                          {challan.number}
                        </span>
                        {challan.paymentReference && (
                          <>
                            <br />
                            {challan.paymentReference}
                          </>
                        )}
                      </td>
                      <td>{date(challan.date)}</td>
                      <td>
                        {challan.bank}
                        {challan.branch && (
                          <>
                            <br />
                            {challan.branch}
                          </>
                        )}
                      </td>
                      <td className="auto-tds-money">
                        {money(challan.totalAmount)}
                      </td>
                      <td className="auto-tds-money">
                        {money(challan.certificateAmount)}
                      </td>
                      <td>
                        {[
                          challan.remarks,
                          challan.economicCode
                            ? `কোড: ${challan.economicCode}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join("; ") || "—"}
                      </td>
                    </tr>
                  ))}
                  {!recipient.challans?.length && (
                    <tr>
                      <td colSpan={7}>চালানের তথ্য এই সনদে সংরক্ষিত নেই</td>
                    </tr>
                  )}
                  <tr>
                    <td colSpan={5}>মোট-</td>
                    <td className="auto-tds-money">
                      {recipient.challans?.length
                        ? money(
                            recipient.challans.reduce(
                              (sum, row) =>
                                sum + Math.round(row.certificateAmount * 100),
                              0,
                            ) / 100,
                          )
                        : "—"}
                    </td>
                    <td />
                  </tr>
                  <tr>
                    <td colSpan={7}>
                      কথায়-{" "}
                      {recipient.challans?.length
                        ? banglaMoneyWords(
                            recipient.challans.reduce(
                              (sum, row) =>
                                sum + Math.round(row.certificateAmount * 100),
                              0,
                            ) / 100,
                          )
                        : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="auto-tds-note">
                * যদি জাতীয় রাজস্ব বোর্ডের সুনির্দিষ্ট নির্দেশনা অনুযায়ী অন্য কোনো
                মাধ্যমে অর্থ পরিশোধ করা হয় তাহলে সংশ্লিষ্ট মাধ্যমের তথ্যাদি প্রদান
                করিতে হইবে।
              </p>
            </section>
            <section className="auto-tds-certification">
              <p>উপরে প্রদত্ত তথ্যাদি সঠিক এবং সম্পূর্ণ, এই মর্মে প্রত্যায়িত করিলাম।</p>
              <div className="auto-tds-signature-grid">
                <div>
                  <p>সনদপত্র ইস্যুকারী ব্যক্তির নাম: {officer?.name}</p>
                  <p>পদবী: {officer?.designation}</p>
                  <p>উইথহোল্ডার আইডেন্টিফিকেশন নম্বর: {officer?.withholdingId}</p>
                  <p>
                    ফোন ও ই-মেইল:{" "}
                    {[officer?.phone, officer?.email]
                      .filter(Boolean)
                      .join(" / ")}
                  </p>
                </div>
                <div className="auto-tds-signature">
                  <div className="auto-tds-signature-images">
                    {officer?.signatureUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={officer?.signatureUrl} alt="স্বাক্ষর" />
                    )}
                    {officer?.sealUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={officer?.sealUrl} alt="সিল" />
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
        ))}
      </div>
    </main>
  );
}
