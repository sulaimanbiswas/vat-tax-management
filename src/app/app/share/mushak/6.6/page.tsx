"use client";

import { useEffect, useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download, Printer, Share2, Loader } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import ENV from "@/config/env";
import { fetchMushakReport } from "@/services/vds-tds.service";

const Mushak66Content = () => {
    const searchParams = useSearchParams();
    const [isDownloading, setIsDownloading] = useState(false);
    const [mounted, setMounted] = useState(false);

    const supplierId = searchParams.get("supplierId");
    const startFrom = searchParams.get("startFrom");
    const endTo = searchParams.get("endTo");
    const status = searchParams.get("status") || "finalized";

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    const { data: response, isLoading, isError } = useQuery({
        queryKey: ["mushak-report", supplierId, startFrom, endTo, status],
        queryFn: () => fetchMushakReport({ supplierId, startFrom, endTo, status }),
        enabled: !!supplierId,
    });

    const data = response?.data || [];

    const totalBaseAmount = data.reduce((sum: number, item) => sum + Number(item.invoiceAmount ?? 0), 0);
    const totalVdsAmount = data.reduce((sum: number, item) => sum + Number(item.vdsAmount ?? 0), 0);

    // --- Action Handlers ---
    const handlePrint = () => {
        window.print();
    };

    const handleShare = async () => {
        const url = window.location.href;
        try {
            await navigator.clipboard.writeText(url);
            toast.success("Link copied to clipboard!", {
                description: "You can now share this URL with anyone.",
            });
        } catch (err) {
            toast.error("Failed to copy link");
        }
    };

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            const url = encodeURIComponent(window.location.href);
            window.open(`/api/generate-pdf?url=${url}`, "_blank");
        } catch (error) {
            toast.error("Failed to generate PDF");
        } finally {
            setIsDownloading(false);
        }
    };

    if (!mounted) return null;

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-gray-50">
                <Loader className="size-8 animate-spin text-primary" />
                <span className="ml-3 text-lg font-medium text-muted-foreground">Generating Mushak 6.6 Report...</span>
            </div>
        );
    }

    if (isError || !supplierId) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-gray-50 text-red-500 font-medium">
                Invalid Request. Please select a specific supplier to generate the report.
            </div>
        );
    }

    return (
        <div className="w-full max-w-[1000px] mx-auto">

            {/* 💡 Action Buttons (Download, Share, Print) -> Hidden on Print */}
            <div className="flex justify-end gap-3 mb-6 print:hidden">
                <Button variant="outline" onClick={handleShare} className="bg-white shadow-sm border-gray-300">
                    <Share2 className="mr-2 size-4" /> Share Link
                </Button>
                <Button variant="outline" onClick={handlePrint} className="bg-white shadow-sm border-gray-300">
                    <Printer className="mr-2 size-4" /> Print
                </Button>
                <Button onClick={handleDownloadPDF} disabled={isDownloading}>
                    {isDownloading ? <Loader className="mr-2 size-4 animate-spin" /> : <Download className="mr-2 size-4" />}
                    {isDownloading ? "Generating..." : "Download PDF"}
                </Button>
            </div>

            {/* 💡 The Official Mushak 6.6 Document Template */}
            <div className="bg-white text-black p-8 md:p-12 shadow-md border border-gray-200 print:shadow-none print:border-none print:p-0" id="mushak-document">

                {/* Document Header */}
                <div className="flex justify-between items-start mb-6">
                    <div className="w-24">
                        <Image
                            src="/images/bd-govt-logo.png"
                            alt="Govt Logo"
                            width={80}
                            height={80}
                        />
                    </div>
                    <div className="text-center flex-1">
                        <h2 className="text-xl font-bold">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</h2>
                        <h3 className="text-lg font-semibold mt-1">জাতীয় রাজস্ব বোর্ড</h3>
                    </div>
                    <div className="w-24 text-right">
                        <div className="border border-black px-3 py-1 font-bold inline-block text-sm">
                            মূসক-৬.৬
                        </div>
                    </div>
                </div>

                {/* Certificate Title */}
                <div className="text-center mb-10">
                    <h1 className="text-xl font-bold bg-gray-200 inline-block px-4 py-2 rounded-md print:border print:border-black print:bg-transparent">
                        উৎসে কর কর্তন সনদপত্র
                    </h1>
                    <p className="text-sm mt-2 font-medium">
                        [বিধি ৪০ এর উপ-বিধি (১) এর দফা (চ) দ্রষ্টব্য]
                    </p>
                </div>

                {/* Company & Certificate Info */}
                <div className="space-y-3 mb-8 text-sm">
                    <div className="flex gap-2">
                        <span className="font-semibold min-w-[250px]">উৎসে কর কর্তনকারী সত্তার নাম:</span>
                        <span className="border-b border-dotted border-gray-500 flex-1">{ENV.COMPANY_NAME}</span>
                    </div>
                    <div className="flex gap-2">
                        <span className="font-semibold min-w-[250px]">উৎসে কর কর্তনকারী সত্তার ঠিকানা:</span>
                        <span className="border-b border-dotted border-gray-500 flex-1">{ENV.COMPANY_ADDRESS}</span>
                    </div>
                    <div className="flex gap-2">
                        <span className="font-semibold min-w-[250px]">উৎসে কর কর্তনকারী সত্তার বিআইএন:</span>
                        <span className="border-b border-dotted border-gray-500 flex-1">{ENV.COMPANY_BIN}</span>
                    </div>

                    <div className="flex justify-between mt-6">
                        <div className="flex gap-2 w-1/2">
                            <span className="font-semibold">উৎসে কর কর্তন সনদপত্র নং:</span>
                            <span className="border-b border-dotted border-gray-500 flex-1">
                                VDS-{format(new Date(), "MMyy")}-{data.length > 0 ? data[0].supplierBinNumber?.slice(-4) : "000"}
                            </span>
                        </div>
                        <div className="flex gap-2 w-1/3">
                            <span className="font-semibold">জারির তারিখ:</span>
                            <span className="border-b border-dotted border-gray-500 flex-1 text-center">
                                {format(new Date(), "dd-MM-yyyy")}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Statement Paragraph */}
                <div className="text-sm mb-6 leading-relaxed text-justify">
                    এই মর্মে প্রত্যয়ন করা যাইতেছে যে, আইনের ধারা ৪৯ অনুযায়ী উৎসে কর কর্তনযোগ্য সরবরাহ হইতে প্রযোজ্য মূল্য সংযোজন কর বাবদ উৎসে কর কর্তন করা হইল। কর্তনকৃত মূল্য সংযোজন করের অর্থ বুক ট্রান্সফার/ট্রেজারি চালান/দাখিলপত্রে বৃদ্ধিকারী সমন্বয়ের মাধ্যমে সরকারি কোষাগারে জমা প্রদান করা হইয়াছে। কপি এতদসংগে সংযুক্ত করা হইল (প্রযোজ্য ক্ষেত্রে)।
                </div>

                {/* Dynamic Data Table */}
                <table className="w-full border-collapse border border-black text-sm mb-16">
                    <thead className="text-center">
                        <tr>
                            <th className="border border-black p-2 align-top font-semibold" rowSpan={2}>ক্রমিক<br />নং</th>
                            <th className="border border-black p-2 font-semibold" colSpan={2}>সরবরাহকারীর</th>
                            <th className="border border-black p-2 font-semibold" colSpan={2}>সংশ্লিষ্ট কর চালানপত্র</th>
                            <th className="border border-black p-2 align-top font-semibold" rowSpan={2}>মোট ২[পণ]৩<br />(টাকা)</th>
                            <th className="border border-black p-2 align-top font-semibold" rowSpan={2}>মূসকের<br />পরিমাণ (টাকা)</th>
                            <th className="border border-black p-2 align-top font-semibold" rowSpan={2}>উৎসে কর্তনকৃত<br />মূসকের পরিমাণ (টাকা)</th>
                        </tr>
                        <tr>
                            <th className="border border-black p-2 font-medium">নাম</th>
                            <th className="border border-black p-2 font-medium">বিআইএন</th>
                            <th className="border border-black p-2 font-medium">নম্বর</th>
                            <th className="border border-black p-2 font-medium">ইস্যুর তারিখ</th>
                        </tr>
                        <tr className="font-normal">
                            <th className="border border-black py-1 text-xs">(১)</th>
                            <th className="border border-black py-1 text-xs">(২)</th>
                            <th className="border border-black py-1 text-xs">(৩)</th>
                            <th className="border border-black py-1 text-xs">(৪)</th>
                            <th className="border border-black py-1 text-xs">(৫)</th>
                            <th className="border border-black py-1 text-xs">(৬)</th>
                            <th className="border border-black py-1 text-xs">(৭)</th>
                            <th className="border border-black py-1 text-xs">(৮)</th>
                        </tr>
                    </thead>
                    <tbody className="text-center">
                        {data.length > 0 ? (
                            data.map((item: any, index: number) => {
                                // Formatting specific amounts
                                const invoiceVal = Number(item.invoiceAmount || 0);
                                const vdsVal = Number(item.vdsAmount || 0);

                                return (
                                    <tr key={item._id || index}>
                                        <td className="border border-black p-2">{(index + 1).toString().padStart(2, '0')}</td>
                                        <td className="border border-black p-2 text-left">{item.supplierName}</td>
                                        <td className="border border-black p-2">{item.supplierBinNumber || "-"}</td>
                                        <td className="border border-black p-2">{item.invoiceNo}</td>
                                        <td className="border border-black p-2">
                                            {item.invoiceDate ? format(new Date(item.invoiceDate), "dd-MM-yyyy") : "-"}
                                        </td>
                                        <td className="border border-black p-2 text-right">
                                            {invoiceVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="border border-black p-2 text-right">
                                            {vdsVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="border border-black p-2 text-right font-bold">
                                            {vdsVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                )
                            })
                        ) : (
                            <tr>
                                <td colSpan={8} className="border border-black p-6 text-gray-500 italic">
                                    কোনো তথ্য পাওয়া যায়নি
                                </td>
                            </tr>
                        )}

                        {/* Table Footer Totals */}
                        {data.length > 0 && (
                            <tr className="font-bold">
                                <td colSpan={5} className="border border-black p-2 text-right">সর্বমোট:</td>
                                <td className="border border-black p-2 text-right">
                                    {totalBaseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="border border-black p-2 text-right">
                                    {totalVdsAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="border border-black p-2 text-right">
                                    {totalVdsAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Signature Area */}
                <div className="flex justify-between mt-24 pt-10">
                    <div className="w-1/2"></div>
                    <div className="w-[35%] text-left border-t border-black pt-2">
                        <p className="font-semibold text-sm mb-2 text-center">ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষর ও সিল</p>
                        <p className="text-sm mt-3">নাম: <span className="inline-block w-48 border-b border-dotted border-gray-400"></span></p>
                        <p className="text-sm mt-3">পদবী: <span className="inline-block w-48 border-b border-dotted border-gray-400"></span></p>
                    </div>
                </div>

            </div>
        </div>
    );
};

// 💡 2. Parent Page Wrapper with Suspense for Next.js build optimization
export default function Mushak66Page() {
    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <Suspense fallback={
                <div className="flex min-h-[60vh] items-center justify-center">
                    <Loader className="size-8 animate-spin text-primary" />
                    <span className="ml-3 text-lg font-medium text-muted-foreground">Loading Module...</span>
                </div>
            }>
                <Mushak66Content />
            </Suspense>
        </div>
    );
}