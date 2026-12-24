import { tdsReturnStyles } from "./tds-return.styles";

import { escapeHtml } from "@/lib/escape-html";

type ReturnFiler = {
  name?: string;
  tin?: string;
  circle?: string;
  zone?: string;
  address?: string;
  phone?: string;
  email?: string;
};

type ReturnSignatory = { name?: string; designation?: string };

const period = "Jan-Mar 2026";
const periodEnd = "31.03.2026";
const bold = (value: string) => `<strong>${value}</strong>`;
const block = (
  x: number,
  y: number,
  width: number,
  content: string,
  className = "",
) =>
  `<div class="block ${className}" style="--x:${x}px;--y:${y}px;--w:${width}px">${content}</div>`;
const heading = (
  x: number,
  y: number,
  width: number,
  title: string,
  subtitle = "",
) => block(x, y, width, `<h2>${title}</h2>${subtitle}`, "heading");

function cell(content = "", attributes = "") {
  return `<td ${attributes}>${content}</td>`;
}

function row(height: number, cells: string, className = "") {
  return `<tr class="${className}" style="height:${height}px">${cells}</tr>`;
}

function columns(widths: number[]) {
  return `<colgroup>${widths.map((width) => `<col style="width:${width}px">`).join("")}</colgroup>`;
}

function grid(widths: number[], rows: string, className = "") {
  return `<table class="grid ${className}">${columns(widths)}<tbody>${rows}</tbody></table>`;
}

function digitBoxes(groups: string[], className = "", separator = "") {
  return `<span class="digits ${className}">${groups
    .map(
      (group) =>
        `<span class="digit-group">${Array.from(group, (digit) => `<span class="digit">${digit}</span>`).join("")}</span>`,
    )
    .join(separator)}</span>`;
}

const fiscalYear = (style = "") =>
  digitBoxes(["2025", "26"], `year ${style}`, "<span>-</span>");
const dateBoxes = (style = "") => digitBoxes(["  ", "04", "2026"], style);
const entryNumber = (style = "") => digitBoxes(["      "], style);
const agency = (x: number, width: number) =>
  block(
    x,
    57,
    width,
    "<span>National Board of Revenue</span><span>www.nbr.gov.bd</span>",
    "agency",
  );

function receipt(filer: ReturnFiler) {
  const rows = [
    row(
      48,
      cell(
        `<div style="margin:0 4px 12px">Return for the Assessment Year</div>${fiscalYear()}`,
      ) +
        cell(
          `Applicable for the month <strong style="margin-left:35px">${period}</strong>`,
          'style="padding-top:12px"',
        ),
    ),
    row(
      11,
      cell(
        `Name of the Person: <strong style="margin-left:22px">${escapeHtml(filer.name)}</strong>`,
        'colspan="2" style="padding-block:0"',
      ),
    ),
    row(
      23,
      cell(`TIN: ${bold(escapeHtml(filer.tin))}`) +
        cell("Withholding Identification Number:"),
    ),
    row(
      81,
      cell(
        `Circle: <strong class="value-gap">${escapeHtml(filer.circle)}</strong>`,
      ) +
        cell(
          `Zone: <strong class="value-gap">${escapeHtml(filer.zone)}</strong>`,
        ),
    ),
    row(
      35,
      cell(
        `Date of Submission <span class="value-gap">(DD-MM-YYYY)</span><br>${dateBoxes()}`,
      ) +
        cell(
          `Tax Office Entry Number<br><span style="margin-left:25px">${entryNumber()}</span>`,
        ),
    ),
    row(
      34,
      cell(
        "Signature and seal of the official receiving the return",
        'colspan="2"',
      ),
    ),
    row(46, cell("Date of Signature") + cell("Contact Number of Tax Office")),
  ];
  return (
    agency(84, 410) +
    heading(
      82,
      90,
      430,
      "ACKNOWLEDGEMENT RECEIPT OF<br>FILING OF TAX DEDUCTION RETURN AT SOURCE",
    ) +
    block(82, 135, 430, grid([217, 213], rows.join("")), "receipt")
  );
}

function basicInformation(filer: ReturnFiler) {
  const type = (text: string, checked = false) =>
    `${text}<span class="check">${checked ? "√" : ""}</span>`;
  const rows = [
    row(
      41,
      cell("01") +
        cell(
          `Return for the Assessment Year<br>${fiscalYear()}`,
          'colspan="2" style="padding-left:13px;--digit-height:17px"',
        ) +
        cell("02") +
        cell(
          `Applicable for the month <strong style="float:right;margin-right:13px">${period}</strong>`,
          'class="middle"',
        ),
    ),
    row(
      37,
      cell("03") +
        cell(
          `Name of the person filing the return:<br><strong style="margin-left:118px">${escapeHtml(filer.name)}</strong>`,
          'colspan="4"',
        ),
    ),
    row(
      24,
      cell("04", 'rowspan="3"') +
        cell("Type of the person (Tick one)", 'colspan="2"') +
        cell() +
        cell(),
    ),
    row(
      24,
      cell("04A") +
        cell(type("A company", true)) +
        cell("04B") +
        cell(type("A co-operative society")),
    ),
    row(
      25,
      cell("04C") + cell(type("An NGO")) + cell("04D") + cell(type("Other")),
    ),
    row(
      36,
      cell("05") +
        cell(
          `TIN: <strong style="margin-left:12px">${escapeHtml(filer.tin)}</strong>`,
          'colspan="2"',
        ) +
        cell("06") +
        cell("Withholding Identification Number:"),
    ),
    row(
      36,
      cell("07") +
        cell(
          `Circle: <strong class="value-gap">${escapeHtml(filer.circle)}</strong>`,
          'colspan="2"',
        ) +
        cell("08") +
        cell(
          `Zone: <strong style="margin-left:19px">${escapeHtml(filer.zone)}</strong>`,
        ),
    ),
    row(
      37,
      cell("09") +
        cell(`Address:<br>${bold(escapeHtml(filer.address))}`, 'colspan="2"') +
        cell("10") +
        cell(
          `Phone(s):<br><strong style="margin-left:20px">${escapeHtml(filer.phone)}</strong>`,
        ),
    ),
    row(
      36,
      cell("11") +
        cell('<strong style="margin-left:32px">N/A</strong>', 'colspan="2"') +
        cell("12") +
        cell(
          `E-mail:<br><strong style="margin-left:20px">${escapeHtml(filer.email)}</strong>`,
        ),
    ),
    row(
      49,
      cell("13") +
        cell(
          'Main business (sector): <strong class="value-gap">Commercial Importer ( Sales Textile Spare Parts)</strong>',
          'colspan="4"',
        ),
    ),
    row(
      24,
      cell("14", 'rowspan="3"') +
        cell("If you are a liaison or a branch office:", 'colspan="4"'),
    ),
    row(36, cell("14A") + cell("Name of the parent company:", 'colspan="3"')),
    row(
      30,
      cell("14B") + cell("Tax residence of the parent company:", 'colspan="3"'),
    ),
  ];
  return (
    agency(86, 439) +
    block(
      68,
      68,
      476,
      `<h2 class="headline">RETURN OF TAX DEDUCTED AT SOURCE</h2><div>[Ref: Rule 13]</div>`,
      "heading",
    ) +
    heading(68, 102, 476, "PART I", bold("Basic information")) +
    block(68, 124, 476, grid([21, 32, 191, 32, 200], rows.join("")))
  );
}

const sources: Array<[section: number, label: string, height: number]> = [
  [86, "Salaries (See Schedule C in the attached table)", 49],
  [88, "From the amount paid to Worker Participatory Fund", 48],
  [89, "Payments made to contractors, suppliers etc.", 48],
  [90, "Payment for services (See Schedule A in the attached table)", 48],
  [91, "Payment for Tangible Assets", 49],
  [92, "Payment for income of media advertisement", 49],
  [93, "Payment to actor/actress", 48],
  [94, "Payment for commission, discount, fee, etc.", 48],
  [95, "Payment made to Travel Agent", 37],
  [96, "Payment for L/C commission", 37],
  [97, "Payment for local letter of credit commission", 48],
  [98, "Payment made to cellular mobile phone operator", 48],
  [
    99,
    "From any payment in excess of the premium of the life insurance policy",
    48,
  ],
  [100, "Payment for Insurance commission", 36],
  [101, "General insurance company surveyors fees", 36],
  [102, "Interest (See Schedule D in the attached table)", 49],
  [104, "Deduction of tax from payment of interest to resident person", 49],
  [108, "Deduction of tax from the service of international phone call", 48],
  [109, "House/office rent", 37],
  [110, "Provide services from Convention Hall, Conference Hall etc.", 48],
  [112, "Subsidy of export", 36],
  [113, "Freight forward agency commission", 36],
  [114, "Deduction of Tax from purchase of Electricity", 49],
  [
    115,
    "Deduction of Tax from any sum paid by real estate developer to land owner",
    48,
  ],
  [
    116,
    "Payment to resident person against services provided to foreign person",
    49,
  ],
  [117, "Dividends (See Schedule E in the attached table)", 37],
  [118, "Received from lotteries etc.", 36],
  [
    119,
    "Deduction or collection of tax at source from income of non-residents",
    49,
  ],
  [123, "Collection of tax from export", 48],
  [
    124,
    "From income remitted from abroad for any services, revenue sharing etc.",
    48,
  ],
  [129, "From Cigarette Manufacturer", 49],
  [132, "From any resident ship business", 48],
  [133, "Collection of tax from public auction sales", 48],
  [134, "Collection of tax from Share Transfer", 49],
  [
    136,
    "Collection of tax from Share Transfer of Shareholder of Stock Exchange",
    49,
  ],
];

const sourceAmounts: Partial<
  Record<number, [persons: string, current: string, cumulative: string]>
> = {
  86: ["1", "1,500.00", "4,500.00"],
  89: ["", "", "-"],
  90: ["", "", "2,000"],
  109: ["1", "3,000.00", "9,000.00"],
  119: ["", "", "-"],
};

function deductionDetails(start: number, end: number) {
  const first = start === 0;
  const noCell = (text: string, rowspan: number) =>
    cell(text, `rowspan="${rowspan}" class="deduction-gutter"`);
  const intro = first
    ? row(
        37,
        noCell("15", end - start + 2) +
          '<th colspan="6" scope="colgroup">Sources and amount of tax deducted at source</th>',
        "part-two-opening",
      )
    : "";
  const labels = [
    "Serial<br>No.",
    "Sources",
    "Section",
    first
      ? "No. of persons from which tax deducted at source"
      : "No. of persons from which tax deducted at",
    `Amount of tax deducted at source in<br>${first ? bold(period) : period}`,
    `Amount deducted at source till<br>${first ? bold(periodEnd) : periodEnd}`,
  ];
  const header = row(
    first ? 58 : 49,
    (first ? "" : noCell("", end - start + 1)) +
      labels
        .map(
          (label, index) =>
            `<th scope="col"${index === 0 ? ' class="serial"' : ""}>${label}</th>`,
        )
        .join(""),
    "part-two-head",
  );
  const rows = sources
    .slice(start, end)
    .map(([section, label, height], index) => {
      const [persons, current, cumulative] = sourceAmounts[section] ?? [
        "",
        "",
        "",
      ];
      return row(
        height,
        [
          cell(`(${start + index + 1})`, 'class="center"'),
          cell(label),
          cell(String(section), 'class="center"'),
          cell(bold(persons), 'class="center"'),
          cell(bold(current), 'class="right"'),
          cell(
            cumulative === "-" ? cumulative : bold(cumulative),
            cumulative === "-" ? 'class="dash"' : 'class="right"',
          ),
        ].join(""),
      );
    });
  return (
    (first
      ? heading(
          77,
          56,
          476,
          "PART II",
          bold("Particulars of tax deducted at source"),
        )
      : "") +
    block(
      68,
      first ? 79 : 67,
      476,
      grid(
        [21, 32, 171, 41, 52, 84, 75],
        intro + header + rows.join(""),
        "details",
      ),
      first ? "first-deductions" : start === 12 ? "second-deductions" : "",
    )
  );
}

const payments = [
  ["2526-0036493942", "2/22/2026", "500.00"],
  ["2526-0044992103", "3/30/2026", "500.00"],
  ["2526-0049465893", "4/20/2026", "500.00"],
  ["2526-0036494111", "2/22/2026", "1,000.00"],
  ["2526-0044993311", "3/30/2026", "1,000.00"],
  ["2526-0049465934", "4/20/2026", "1,000.00"],
];

function paymentDetails() {
  const totalRows = [
    row(
      25,
      cell("16") +
        cell(
          "Payment of the tax withheld to the credit of the government",
          'colspan="3"',
        ),
    ),
    row(
      24,
      cell("", 'rowspan="3"') +
        cell("16A") +
        cell("Total amount withheld") +
        cell(bold("4,500.00"), 'class="right middle"'),
    ),
    row(
      24,
      cell("16B") +
        cell("Total amount paid to the credit of the Government") +
        cell(bold("4,500.00"), 'class="right middle"'),
    ),
    row(
      25,
      cell("16C") +
        cell("Excess or deficit of payment (if any)<br>16A-16B") +
        cell("-", 'class="center middle"'),
    ),
  ];
  const paymentHeader = [
    row(
      24,
      cell("17", 'rowspan="21"') +
        cell(
          "Details of payment of the tax deducted at source to the credit of the government (add lines if necessary)",
          'colspan="5" class="middle"',
        ),
    ),
    row(
      24,
      ["SL", "Challan* No.", "Date", "Bank", "Amount ৳"]
        .map((label) => `<th scope="col" class="middle">${label}</th>`)
        .join(""),
    ),
  ];
  const paymentRows = Array.from({ length: 18 }, (_, index) => {
    const payment = payments[index];
    return row(
      index === 0 ? 24 : 12,
      [
        cell(String(index + 1), 'class="center middle"'),
        cell(payment?.[0], 'class="middle"'),
        cell(payment?.[1], 'class="middle"'),
        cell(payment ? "Brack Bank-HO" : "", 'class="center middle"'),
        cell(bold(payment?.[2] ?? ""), 'class="right middle"'),
      ].join(""),
    );
  });
  const paymentTotal = row(
    12,
    cell("17A", 'class="center"') +
      cell("Total payment to the credit of the government", 'colspan="3"') +
      cell(bold("4,500.00"), 'class="right"'),
  );
  return (
    heading(
      84,
      57,
      460,
      "PART III",
      `${bold("Particulars of payment of tax deducted at source")}<br>(attach proof of payments)`,
    ) +
    block(84, 104, 460, grid([37, 32, 265, 126], totalRows.join(""))) +
    block(
      84,
      214,
      460,
      grid(
        [37, 32, 123, 89, 89, 90],
        paymentHeader.join("") + paymentRows.join("") + paymentTotal,
        "entry-table",
      ) +
        '<div style="padding:1px 3px">*if payment is made in any other mode specified by the Board, provide information relevant to that mode.</div>',
    )
  );
}

function verification(signatory: ReturnSignatory) {
  const declaration = `<p>${bold("Verification")}</p>
    <p>I, ${bold(escapeHtml(signatory.name))} , Father/Husband : ${bold("")} , UTIN/TIN: ${bold("")} <span style="float:right">solemnly</span><br>declare that-</p>
    <p>(a) &nbsp; to the best of my knowledge and belief the information given in this return and statements and documents annexed or attached herewith are correct and complete;</p>
    <p>(b) &nbsp; I ${bold("(Director-Sales and Administration)")} am signing this return in my capacity and I am competent to sign this return and verify it.</p>`;
  const rows = [
    row(96, cell("19", 'rowspan="4"') + cell(declaration, 'colspan="2"')),
    row(
      49,
      cell(
        `Name<div class="indented">${bold(escapeHtml(signatory.name))}</div>`,
      ) + cell("Signature", 'rowspan="2"'),
    ),
    row(
      48,
      cell(
        `Designation<div class="indented" style="margin-top:12px">${bold(escapeHtml(signatory.designation))}</div>`,
      ),
    ),
    row(
      49,
      cell(
        `Date of Signature (DD-MM-YYYY)<br><span style="margin-left:10px">${dateBoxes("large-digits")}</span>`,
      ) +
        cell(
          'Place of Signature<br><strong style="margin-left:20px">Dhaka, Bangladesh</strong>',
        ),
    ),
  ];
  return (
    heading(84, 56, 460, "PART IV", "Enclosures and Verification") +
    block(
      84,
      79,
      460,
      grid(
        [37, 423],
        row(
          37,
          cell("18") +
            cell("Other statements, documents, etc. attached (list all)"),
        ),
      ),
    ) +
    block(84, 140, 460, grid([37, 223, 200], rows.join(""), "verification")) +
    heading(
      84,
      419,
      460,
      "<u>For official use only</u>",
      "Return Submission Information",
    ) +
    block(
      84,
      442,
      460,
      grid(
        [208, 252],
        row(
          50,
          cell(
            `Date of Submission (DD-MM-YYYY)<br>${dateBoxes("large-digits")}`,
          ) +
            cell(
              `Tax Office Entry Number<br><span style="margin-left:48px">${entryNumber("large-digits")}</span>`,
            ),
        ),
      ),
    )
  );
}

function signatureBlock(signatory: ReturnSignatory) {
  return `<div>Signature and Seal</div>
    <div class="signature-line"><span>Name</span><span>${escapeHtml(signatory.name)}</span></div>
    <div class="signature-line"><span>Designation</span><span>${escapeHtml(signatory.designation)}</span></div>
    <div>Date</div>`;
}

function salarySchedule(signatory: ReturnSignatory) {
  const widths = [
    16, 91, 56, 63, 54, 63, 51, 50, 49, 45, 54, 44, 45, 57, 43, 53, 79, 45, 47,
    50, 49,
  ];
  const labels = [
    "Sl.<br>No",
    "Name",
    "Designation",
    "TIN",
    "Basic Salary",
    '<span style="font-size:6.5px">Bonus, arrear,<br>advance, leave<br>encashment,<br>overtime</span>',
    "House rent<br>allowances",
    "Conveyance<br>allowances",
    "Medical<br>allowances",
    "Other<br>allowances",
    "Non-cash<br>benefits:<br>Accomodation",
    "Non-cash<br>benefits:<br>Transport",
    "Non-cash<br>benefits:<br>Other",
    "Contribution<br>of employer in<br>RPF/GF/PF",
    "Total",
    "Amount of<br>Tax deducted",
    "Challan No*",
    "Challan<br>Date",
    "Bank Name",
    "Amount",
    "Remarks",
  ];
  const detail = [
    "1",
    escapeHtml(signatory.name),
    "Managing<br>Director",
    "",
    "90,000",
    "",
    "45,000",
    "6,000",
    "9,000",
    "-",
    "-",
    "-",
    "",
    "",
    "150,000",
    "1,500",
    payments
      .slice(0, 3)
      .map(([number]) => number)
      .join("<br>"),
    "",
    "",
    "1,500",
    "",
  ];
  const rightAligned = new Set([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19]);
  const salaryCells = (values: string[]) =>
    values
      .map((value, index) =>
        cell(
          value,
          rightAligned.has(index)
            ? 'class="right"'
            : index === 1
              ? ""
              : 'class="center"',
        ),
      )
      .join("");
  const emptyRowDashes = [
    [9, 10, 11],
    [4, 6, 7, 8],
    [6, 7, 8, 15, 19],
    [15, 19],
    [15, 19],
    [14],
    [14],
  ];
  const emptyRows = emptyRowDashes.map((dashes, index) =>
    row(
      index < 2 ? 32 : 11,
      salaryCells(
        widths.map((_, col) =>
          col === 0 ? String(index + 2) : dashes.includes(col) ? "-" : "",
        ),
      ),
    ),
  );
  const subtotals = [
    "90,000.00",
    "-",
    "45,000.00",
    "6,000.00",
    "9,000.00",
    "-",
    "-",
    "-",
    "-",
    "-",
    "#######",
    "1,500.00",
  ];
  const totalRow = row(
    12,
    cell("Total", 'colspan="4" class="center"') +
      subtotals
        .map((value) =>
          cell(value === "-" ? value : bold(value), 'class="right"'),
        )
        .join("") +
      cell("", 'colspan="3" class="open"') +
      cell(bold("1,500.00"), 'class="right"') +
      cell("", 'class="open"'),
  );
  const rows = [
    row(
      11,
      '<th colspan="16" scope="colgroup" style="text-align:left">1. Particulars of the employee from whom the deduction of tax is made</th>' +
        '<th colspan="5" scope="colgroup">2. Payment of deducted tax to the credit of the Government</th>',
    ),
    row(44, labels.map((label) => `<th scope="col">${label}</th>`).join("")),
    row(
      11,
      labels
        .map((_, index) => `<th>${index < 16 ? index + 1 : index - 15}</th>`)
        .join(""),
    ),
    row(31, salaryCells(detail)),
    ...emptyRows,
    totalRow.replace("<tr ", '<tr class="schedule-c-total" '),
  ];
  return (
    block(
      38,
      124,
      1104,
      "<strong>Schedule-C<br>Particulars of tax deducted at source from salaries</strong>",
      "heading schedule",
    ) +
    block(38, 156, 1104, grid(widths, rows.join(""), "schedule")) +
    block(56, 409, 300, signatureBlock(signatory), "schedule salary-signature")
  );
}

function employeeReturnSchedule(
  filer: ReturnFiler,
  signatory: ReturnSignatory,
) {
  const employer = [
    row(
      9,
      cell(bold("Name of Employer's :"), 'class="right"') +
        cell(bold(escapeHtml(filer.name)), 'class="center"') +
        cell(bold("TIN :"), 'class="right"') +
        cell(bold(escapeHtml(filer.tin)), 'class="center"'),
    ),
    row(
      9,
      cell(bold("Adress:"), 'class="right"') +
        cell(bold(escapeHtml(filer.address)), 'class="center"') +
        cell(bold("Phone :"), 'class="right"') +
        cell(bold(escapeHtml(filer.phone)), 'class="center"'),
    ),
    row(
      8,
      cell(bold("Email :"), 'class="center"') +
        cell() +
        cell("", 'colspan="2" style="border:0"'),
    ),
  ];
  const labels = [
    "Sl.<br>No",
    "Name of employee",
    "Designation",
    "TIN",
    "Tax Circle/Tax<br>Zone/Unit",
    "Date of Return<br>Filing",
    "Serial number issued by the Income Tax Authority subject to filing of returns",
    "Remarks",
  ];
  const employees = [
    [
      "Sheng Yalin",
      "Managing Director",
      "712102777448",
      "223(Company)/11",
      "8-Sep-25",
      "1153",
      "-",
    ],
    [
      escapeHtml(signatory.name),
      "Director",
      "",
      "83/04",
      "7-Oct-25",
      "9862549070",
      "",
    ],
  ];
  const rows = [
    row(51, labels.map((label) => `<th scope="col">${label}</th>`).join("")),
    row(8, labels.map((_, index) => `<th>${index + 1}</th>`).join("")),
    ...Array.from({ length: 6 }, (_, index) =>
      row(
        index === 0 ? 15 : 8,
        cell(String(index + 1), 'class="center"') +
          labels
            .slice(1)
            .map((_, col) =>
              cell(employees[index]?.[col], col < 2 ? "" : 'class="center"'),
            )
            .join(""),
      ),
    ),
  ];
  return `<div class="schedule schedule-g">
    ${heading(121, 38, 427, "Schedule-G", bold("Particulars of return filing of employees<br>(This return has to be filed once a year and only with the return filed in the month of April.)"))}
    ${block(157, 68, 195, bold('Income Year : <span style="margin-left:39px">2024-2025</span>'))}
    ${block(121, 81, 396, grid([73, 154, 44, 125], employer.join("")))}
    ${block(121, 114, 362, bold("Particulars of return filing of employees"))}
    ${block(121, 121, 362, grid([12, 61, 47, 55, 54, 42, 57, 34], rows.join("")))}
    ${block(123, 237, 397, "I certify that -<br>a.) &nbsp; The above statement contains a complete list of employees and details their submission of return of income;<br>b.) &nbsp; The description is accurate and complete.")}
    ${block(133, 268, 250, signatureBlock(signatory), "employee-signature")}
  </div>`;
}

export function renderTdsReturn(
  preview: boolean,
  filer: ReturnFiler,
  signatory: ReturnSignatory,
) {
  const pages = [
    receipt(filer),
    basicInformation(filer),
    deductionDetails(0, 12),
    deductionDetails(12, 27),
    deductionDetails(27, 35),
    paymentDetails(),
    verification(signatory),
    salarySchedule(signatory),
    employeeReturnSchedule(filer, signatory),
  ];
  return `<!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>TDS Return</title>
      <style>${tdsReturnStyles}</style>
    </head>
    <body>
      ${
        preview
          ? `<header class="toolbar">
        <a href="/vds-tds">Back to VDS TDS</a>
        <strong>TDS Return</strong>
        <a class="download" href="/api/vds-tds/tds-return?pdf=1">Download PDF</a>
      </header>`
          : ""
      }
      <main class="sheets" id="mushak-document">
        ${pages
          .map(
            (
              page,
              index,
            ) => `<section class="sheet${index === 7 ? " landscape" : ""}" aria-label="Page ${index + 1}">
          <div class="return-sample">Sample return · illustrative schedules</div>
          <div class="sheet-content">${page}</div>
        </section>`,
          )
          .join("")}
      </main>
    </body>
    </html>`;
}
