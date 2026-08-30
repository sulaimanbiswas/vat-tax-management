import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronRight,
  CircleDot,
  FileCheck2,
  Fingerprint,
  Landmark,
  LockKeyhole,
  Menu,
  MoveUpRight,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";

const capabilities = [
  {
    number: "01",
    title: "Capture every obligation",
    description:
      "Bring suppliers, VAT codes, VDS and TDS records into one governed operating layer.",
    detail: "Structured from day one",
  },
  {
    number: "02",
    title: "Review with context",
    description:
      "Approvers see the document, calculation, owner and history before taking action.",
    detail: "No spreadsheet archaeology",
  },
  {
    number: "03",
    title: "Close with confidence",
    description:
      "Generate consistent tax documents and preserve an audit-ready trail for every period.",
    detail: "Evidence stays attached",
  },
];

const controls = [
  {
    icon: Fingerprint,
    title: "Permission-led by design",
    description:
      "Granular roles keep preparation, review and administration responsibilities clearly separated.",
  },
  {
    icon: ShieldCheck,
    title: "Traceable, not mysterious",
    description:
      "Activity logs and login history make operational accountability part of the everyday workflow.",
  },
  {
    icon: Landmark,
    title: "Built around local practice",
    description:
      "Bangladesh-ready VAT, VDS and TDS terminology, dates, currency and document flows.",
  },
];

const assurances = [
  { icon: FileCheck2, label: "Audit-ready records" },
  { icon: UsersRound, label: "Granular permissions" },
  { icon: Building2, label: "Multi-function workflow" },
  { icon: LockKeyhole, label: "Controlled access" },
];

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3" aria-label="VAT Tax">
      <span
        className={`grid size-9 place-items-center border ${
          inverse
            ? "border-white/25 bg-white text-[#0b1512]"
            : "border-[#16231e] bg-[#16231e] text-[#f3f0e7]"
        }`}
      >
        <ReceiptText className="size-[18px]" strokeWidth={1.8} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-[-0.02em]">
          VAT
          <span className={inverse ? "text-[#48d9a1]" : "text-[#168d62]"}>
            TAX
          </span>
        </span>
        <span
          className={`mt-1 text-[8px] font-medium tracking-[0.22em] uppercase ${
            inverse ? "text-white/45" : "text-[#6d756f]"
          }`}
        >
          Compliance OS
        </span>
      </span>
    </span>
  );
}

export default function Home() {
  return (
    <main className="landing-shell min-h-screen overflow-hidden bg-[#f3f0e7] text-[#122019]">
      <header className="relative z-50 border-b border-[#122019]/12">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#178c63]"
          >
            <BrandMark />
          </Link>

          <nav
            className="hidden items-center gap-8 lg:flex"
            aria-label="Primary navigation"
          >
            <a className="landing-nav-link" href="#platform">
              Platform
            </a>
            <a className="landing-nav-link" href="#workflow">
              Workflow
            </a>
            <a className="landing-nav-link" href="#control">
              Control
            </a>
            <a className="landing-nav-link" href="#about">
              Why VATTax
            </a>
          </nav>

          <div className="hidden items-center gap-5 sm:flex">
            <Link
              href="/login"
              className="text-[13px] font-semibold text-[#26372f] transition-colors hover:text-[#168d62]"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="group inline-flex h-11 items-center gap-3 bg-[#122019] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1f4f3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#178c63]"
            >
              Open workspace
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <details className="group relative sm:hidden">
            <summary className="grid size-10 list-none place-items-center border border-[#122019]/20 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5 group-open:hidden" />
              <X className="hidden size-5 group-open:block" />
              <span className="sr-only">Toggle navigation</span>
            </summary>
            <div className="absolute top-12 right-0 w-[calc(100vw-2.5rem)] border border-[#122019]/15 bg-[#f3f0e7] p-5 shadow-[0_24px_70px_rgba(18,32,25,0.16)]">
              <nav className="flex flex-col" aria-label="Mobile navigation">
                {[
                  ["Platform", "#platform"],
                  ["Workflow", "#workflow"],
                  ["Control", "#control"],
                  ["Why VATTax", "#about"],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    className="flex items-center justify-between border-b border-[#122019]/10 py-4 text-sm font-semibold"
                  >
                    {label}
                    <ChevronRight className="size-4" />
                  </a>
                ))}
                <Link
                  href="/login"
                  className="mt-5 flex h-12 items-center justify-center gap-2 bg-[#122019] text-sm font-semibold text-white"
                >
                  Open workspace <ArrowRight className="size-4" />
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </header>

      <section className="relative">
        <div
          className="landing-grid absolute inset-0 opacity-55"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[0.86fr_1.14fr]">
          <div className="relative flex min-h-[680px] flex-col justify-between border-[#122019]/12 px-5 pt-16 pb-10 sm:px-8 sm:pt-20 lg:border-r lg:px-12 lg:pt-24 lg:pb-12">
            <div>
              <div className="mb-8 flex items-center gap-3 text-[10px] font-semibold tracking-[0.2em] text-[#486056] uppercase">
                <span className="size-1.5 bg-[#1dc68a]" />
                Bangladesh compliance operations
              </div>
              <h1 className="max-w-[680px] text-[clamp(3.25rem,7.2vw,7.4rem)] leading-[0.86] font-semibold tracking-[-0.075em] text-[#102018]">
                Compliance,
                <span className="landing-outline-word block">
                  under control.
                </span>
              </h1>
              <p className="mt-8 max-w-[560px] text-[17px] leading-7 text-[#4b5b53] sm:text-[19px] sm:leading-8">
                A focused operating system for VAT, VDS and TDS—connecting
                suppliers, calculations, documents and approvals in one
                accountable workflow.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="group inline-flex h-13 items-center justify-center gap-4 bg-[#168d62] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0f6f4b] sm:justify-start"
                >
                  Enter your workspace
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#platform"
                  className="inline-flex h-13 items-center justify-center gap-3 border border-[#122019]/20 px-6 text-sm font-semibold transition-colors hover:border-[#122019]/50 hover:bg-white/35"
                >
                  See the system
                  <MoveUpRight className="size-4" />
                </a>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-4 border-t border-[#122019]/15 pt-6 lg:max-w-[580px]">
              {[
                ["BDT", "Native currency"],
                ["UTC +6", "Dhaka time"],
                ["Role-based", "Controlled access"],
              ].map(([value, label]) => (
                <div key={value}>
                  <div className="text-sm font-semibold tracking-[-0.02em]">
                    {value}
                  </div>
                  <div className="mt-1 text-[10px] leading-4 text-[#718078] uppercase">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[620px] bg-[#d9dfd6] p-4 sm:p-8 lg:min-h-[680px] lg:p-12">
            <div className="absolute top-6 right-6 hidden items-center gap-2 text-[9px] font-semibold tracking-[0.18em] text-[#516158] uppercase sm:flex">
              <CircleDot className="size-3 text-[#168d62]" />
              Live operational view
            </div>

            <div className="relative mt-10 overflow-hidden border border-[#14251d]/15 bg-[#eef0e9] shadow-[0_35px_90px_rgba(25,45,36,0.18)] sm:mt-12 lg:mt-16">
              <div className="flex h-12 items-center justify-between border-b border-[#14251d]/12 px-4 sm:px-5">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#d96e5d]" />
                  <span className="size-2 rounded-full bg-[#d9b95d]" />
                  <span className="size-2 rounded-full bg-[#5db985]" />
                </div>
                <div className="text-[9px] font-semibold tracking-[0.16em] text-[#6d7b74] uppercase">
                  August · FY 2026–27
                </div>
                <div className="size-7 border border-[#14251d]/12 bg-white/50" />
              </div>

              <div className="grid min-h-[480px] sm:grid-cols-[168px_1fr]">
                <aside className="hidden border-r border-[#14251d]/12 bg-[#13231c] p-4 text-white sm:block">
                  <BrandMark inverse />
                  <div className="mt-10 space-y-1">
                    {[
                      ["Overview", true],
                      ["Suppliers", false],
                      ["VDS · TDS", false],
                      ["Documents", false],
                      ["Activity", false],
                    ].map(([item, active]) => (
                      <div
                        key={String(item)}
                        className={`flex h-9 items-center justify-between px-3 text-[11px] ${
                          active ? "bg-white/10 text-white" : "text-white/48"
                        }`}
                      >
                        {item}
                        {active && <span className="size-1.5 bg-[#48d9a1]" />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-24 border-t border-white/10 pt-4">
                    <div className="text-[9px] tracking-[0.14em] text-white/35 uppercase">
                      Workspace
                    </div>
                    <div className="mt-2 text-[11px] text-white/70">
                      Apex Industries Ltd.
                    </div>
                  </div>
                </aside>

                <div className="p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[9px] font-semibold tracking-[0.16em] text-[#74827b] uppercase">
                        Period control
                      </p>
                      <h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] sm:text-2xl">
                        August close
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 border border-[#168d62]/25 bg-[#168d62]/8 px-3 py-2 text-[10px] font-semibold text-[#0d714c]">
                      <BadgeCheck className="size-3.5" /> On track
                    </div>
                  </div>

                  <div className="mt-7 grid grid-cols-3 border-y border-[#14251d]/12">
                    {[
                      ["৳ 2.48M", "Tax base"],
                      ["৳ 186K", "VDS due"],
                      ["92%", "Reviewed"],
                    ].map(([value, label], index) => (
                      <div
                        key={label}
                        className={`py-4 ${index ? "border-l border-[#14251d]/12 pl-4" : ""}`}
                      >
                        <div className="text-base font-semibold tracking-[-0.03em] sm:text-xl">
                          {value}
                        </div>
                        <div className="mt-1 text-[9px] text-[#76837d] uppercase">
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <div className="mb-3 flex items-end justify-between">
                      <div>
                        <div className="text-xs font-semibold">
                          Review queue
                        </div>
                        <div className="mt-1 text-[9px] text-[#7a8780]">
                          Latest obligations requiring attention
                        </div>
                      </div>
                      <span className="text-[9px] font-semibold text-[#168d62]">
                        View all 12
                      </span>
                    </div>

                    <div className="border-t border-[#14251d]/12">
                      {[
                        ["Northstar Logistics", "VDS 6.3", "৳ 42,600", "Ready"],
                        [
                          "Bengal Office Supply",
                          "TDS 3%",
                          "৳ 18,250",
                          "Review",
                        ],
                        ["Delta Technical", "VDS 7.5%", "৳ 31,480", "Ready"],
                      ].map(([supplier, type, amount, status]) => (
                        <div
                          key={supplier}
                          className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-[#14251d]/10 py-3"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-semibold sm:text-xs">
                              {supplier}
                            </div>
                            <div className="mt-1 text-[9px] text-[#7c8882]">
                              {type} · {amount}
                            </div>
                          </div>
                          <span
                            className={`flex items-center gap-1.5 text-[9px] font-semibold ${status === "Ready" ? "text-[#168d62]" : "text-[#9b6c12]"}`}
                          >
                            <span
                              className={`size-1.5 ${status === "Ready" ? "bg-[#23aa78]" : "bg-[#d3a23b]"}`}
                            />
                            {status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between bg-[#13231c] px-4 py-3 text-white">
                    <div>
                      <div className="text-[9px] text-white/45">
                        Next filing checkpoint
                      </div>
                      <div className="mt-1 text-[11px] font-semibold">
                        15 September · 16 days
                      </div>
                    </div>
                    <div className="grid size-8 place-items-center bg-[#48d9a1] text-[#13231c]">
                      <ArrowRight className="size-4" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute bottom-4 left-6 hidden items-center gap-3 sm:flex lg:bottom-6 lg:left-12">
              <span className="font-mono text-[9px] text-[#65736c]">
                SYS / CONTROL / 01
              </span>
              <span className="h-px w-16 bg-[#122019]/25" />
            </div>
          </div>
        </div>
      </section>

      <section
        className="border-y border-[#122019]/12 bg-[#e9e7df]"
        aria-label="Platform assurances"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4">
          {assurances.map(({ icon: AssuranceIcon, label }, index) => {
            return (
              <div
                key={String(label)}
                className={`flex min-h-20 items-center gap-3 px-5 text-[11px] font-semibold tracking-[0.02em] sm:px-8 lg:px-10 ${
                  index % 2 ? "border-l" : ""
                } ${index > 1 ? "border-t lg:border-t-0" : ""} lg:border-l lg:first:border-l-0 border-[#122019]/12`}
              >
                <AssuranceIcon
                  className="size-4 text-[#168d62]"
                  strokeWidth={1.7}
                />
                {label}
              </div>
            );
          })}
        </div>
      </section>

      <section id="platform" className="bg-[#f3f0e7] py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
            <div className="lg:sticky lg:top-12 lg:self-start">
              <div className="landing-eyebrow">The operating layer</div>
              <h2 className="mt-6 max-w-md text-4xl leading-[1.02] font-semibold tracking-[-0.055em] sm:text-5xl">
                From source record to signed-off period.
              </h2>
              <p className="mt-6 max-w-md text-base leading-7 text-[#5c6962]">
                VATTax replaces scattered handoffs with one legible chain of
                responsibility—without making the work feel heavier.
              </p>
            </div>

            <div id="workflow" className="border-t border-[#122019]/20">
              {capabilities.map((item) => (
                <article
                  key={item.number}
                  className="group grid gap-5 border-b border-[#122019]/20 py-8 sm:grid-cols-[58px_1fr_auto] sm:items-start sm:py-10"
                >
                  <span className="font-mono text-[10px] text-[#168d62]">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.035em] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-[#66726c] sm:text-base sm:leading-7">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[#536159] uppercase sm:pt-2">
                    <Check className="size-3.5 text-[#168d62]" /> {item.detail}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="control"
        className="bg-[#102019] py-24 text-[#f3f0e7] sm:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <div className="flex items-center gap-3 text-[10px] font-semibold tracking-[0.2em] text-[#58d7a7] uppercase">
                <span className="h-px w-8 bg-[#58d7a7]" /> Governance, built in
              </div>
              <h2 className="mt-8 max-w-2xl text-4xl leading-[1.02] font-semibold tracking-[-0.055em] sm:text-6xl">
                Strong controls.
                <br />
                Quietly working.
              </h2>
            </div>
            <div className="flex items-end">
              <p className="max-w-xl text-base leading-7 text-white/55 sm:text-lg sm:leading-8">
                Enterprise reliability should feel calm. The controls stay
                present in the workflow, so your team can move quickly without
                losing oversight.
              </p>
            </div>
          </div>

          <div className="mt-16 grid border-t border-white/15 lg:grid-cols-3">
            {controls.map((control, index) => (
              <article
                key={control.title}
                className={`border-b border-white/15 py-9 lg:border-b-0 lg:p-10 ${index ? "lg:border-l" : "lg:pl-0"}`}
              >
                <control.icon
                  className="size-6 text-[#58d7a7]"
                  strokeWidth={1.5}
                />
                <h3 className="mt-12 text-lg font-semibold tracking-[-0.025em]">
                  {control.title}
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-6 text-white/48">
                  {control.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="relative bg-[#dce2d9] py-24 sm:py-32">
        <div
          className="landing-grid absolute inset-0 opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[0.55fr_1.45fr]">
            <div className="landing-eyebrow">Why VATTax</div>
            <div>
              <blockquote className="max-w-5xl text-[clamp(2.25rem,5vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.065em]">
                Tax operations deserve better than a patchwork of files,
                follow-ups and fragile memory.
              </blockquote>
              <div className="mt-12 flex flex-col justify-between gap-8 border-t border-[#122019]/20 pt-7 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 text-sm text-[#536159]">
                  <Sparkles className="size-4 text-[#168d62]" />
                  Built for finance teams that value clarity.
                </div>
                <Link
                  href="/login"
                  className="group inline-flex h-13 items-center justify-center gap-4 bg-[#122019] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#1e4e3b]"
                >
                  Start working securely
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0b1512] text-white">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 border-b border-white/12 py-14 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <BrandMark inverse />
              <p className="mt-6 max-w-sm text-sm leading-6 text-white/42">
                Professional VAT, VDS and TDS management for accountable
                Bangladesh businesses.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-4 text-xs font-medium text-white/60">
              <a className="hover:text-white" href="#platform">
                Platform
              </a>
              <a className="hover:text-white" href="#workflow">
                Workflow
              </a>
              <a className="hover:text-white" href="#control">
                Security
              </a>
              <Link className="text-[#58d7a7] hover:text-white" href="/login">
                Workspace →
              </Link>
            </div>
          </div>
          <div className="flex flex-col gap-3 py-6 text-[10px] tracking-[0.08em] text-white/30 uppercase sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} VATTax. All rights reserved.
            </span>
            <span>Bangladesh · Asia/Dhaka · BDT</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
