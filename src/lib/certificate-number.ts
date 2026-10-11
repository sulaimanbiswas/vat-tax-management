export const isCertificateNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export const formatCertificateNumber = (value: unknown) =>
  isCertificateNumber(value)
    ? value.toLocaleString("bn-BD", { useGrouping: false })
    : "—";

export const formatCertificateMoney = (value: unknown) =>
  isCertificateNumber(value)
    ? value.toLocaleString("bn-BD", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "—";
