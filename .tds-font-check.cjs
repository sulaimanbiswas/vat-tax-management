const fs = require("fs"),
  path = require("path"),
  ts = require("typescript"),
  React = require("react"),
  { renderToStaticMarkup } = require("react-dom/server"),
  puppeteer = require("puppeteer-core");
let doc;
function load(file) {
  const mod = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  new Function("require", "module", "exports", code)(
    (id) => {
      if (id === "next/link")
        return ({ children }) => React.createElement("span", null, children);
      if (id === "@/components/ui/button")
        return {
          Button: ({ children }) => React.createElement("span", null, children),
        };
      if (id === "next/navigation")
        return { useSearchParams: () => new URLSearchParams("id=test") };
      if (id === "@tanstack/react-query")
        return { useQuery: () => ({ data: { data: doc } }) };
      if (id === "@/services/tax-document.service") return {};
      if (id.startsWith("@/lib/"))
        return load(path.resolve("src", id.slice(2) + ".ts"));
      if (id === "./automatic-certificate")
        return load(
          path.resolve(
            "src/app/share/tds-certificate/automatic-certificate.tsx",
          ),
        );
      return require(id);
    },
    mod,
    mod.exports,
  );
  return mod.exports.default || mod.exports;
}
const auto = load("src/app/share/tds-certificate/automatic-certificate.tsx"),
  manual = load("src/app/share/tds-certificate/page.tsx");
const font = fs.readFileSync("public/fonts/Kalpurush.ttf").toString("base64");
const challan = {
  challanId: "c",
  number: "2526-00593790821",
  date: "2026-10-14",
  bank: "Agrni Bank LTD",
  branch: "Dhaka Main Branch",
  totalAmount: 38789,
  certificateAmount: 250,
};
function fixture(count) {
  const items = Array.from({ length: count }, (_, i) => ({
    sourceRecordId: String(i),
    sourceStatus: "finalized",
    amount: 250,
    tdsAmount: 250,
    description: "পণ্য সরবরাহ ও সংশ্লিষ্ট সেবা প্রদান",
    invoiceNo: "INV-2026-001",
    invoiceDate: "2026-10-01",
    deductionDate: "2026-10-14",
    section: "৮৯",
    serviceCode: "S004.00",
    taxRate: 5,
  }));
  return {
    documentType: "tds-certificate",
    documentNumber: "TDS-2026-000001",
    issueDate: "2026-10-14",
    companySnapshot: {
      nameBangla: "উদাহরণ ট্রেডিং কোম্পানি লিমিটেড",
      address: "১২৩ মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০, বাংলাদেশ",
    },
    issuerSnapshot: {
      name: "মোহাম্মদ আব্দুর রহমান",
      designation: "ব্যবস্থাপক, অর্থ ও হিসাব",
      withholdingId: "123456789012",
      phone: "01712345678",
      email: "accounts@example.com",
    },
    items,
    totals: { tdsAmount: 250 * count },
    tdsRecipients: [
      {
        supplierId: "s",
        name: "মেসার্স উদাহরণ সরবরাহকারী প্রতিষ্ঠান",
        address: "৪৫ বাণিজ্যিক সড়ক, আগ্রাবাদ, চট্টগ্রাম, বাংলাদেশ",
        tin: "123456789012",
        items,
        challans: [challan],
      },
    ],
    tdsDetails: {
      recipientName: "মেসার্স উদাহরণ সরবরাহকারী প্রতিষ্ঠান",
      recipientAddress: "৪৫ বাণিজ্যিক সড়ক, আগ্রাবাদ, চট্টগ্রাম, বাংলাদেশ",
      hasTin: true,
      recipientTin: "123456789012",
      deductionDate: "2026-10-14",
      description: "পণ্য সরবরাহ ও সংশ্লিষ্ট সেবা প্রদান",
      section: "৮৯",
      challans: [challan],
      amountInWords: "দুই শত পঞ্চাশ টাকা মাত্র",
    },
  };
}
(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    pipe: true,
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123 });
    await page.emulateMediaType("print");
    for (const kind of ["auto", "manual"])
      for (const count of [1, 8]) {
        doc = fixture(count);
        if (kind === "manual") delete doc.tdsRecipients;
        const html = renderToStaticMarkup(
          React.createElement(kind === "auto" ? auto : manual, {
            doc,
            id: "test",
          }),
        );
        await page.setContent(
          `<style>@font-face{font-family:Kalpurush;src:url(data:font/ttf;base64,${font})}*{box-sizing:border-box}body{margin:0}table{font:inherit}</style>${html}`,
        );
        await page.evaluate(() => document.fonts.ready);
        const pdf = await page.pdf({
          preferCSSPageSize: true,
          printBackground: true,
        });
        const pages = (
          Buffer.from(pdf)
            .toString("latin1")
            .match(/\/Type\s*\/Page\b/g) || []
        ).length;
        console.log(kind, count, "entries:", pages, "pages");
        if (count === 1) {
          await page.screenshot({
            path: ".tds-font-" + kind + ".png",
            fullPage: true,
          });
          if (pages !== 1) throw Error("Single entry overflow");
          const fits = await page.evaluate(() => {
            const el = document.querySelector('[class$="challan-number"]');
            return (
              el.getBoundingClientRect().width <=
              el.parentElement.clientWidth - 10
            );
          });
          if (!fits) throw Error("Challan number overflow");
        }
        if (count === 8 && pages < 2) throw Error("Pagination failed");
      }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
