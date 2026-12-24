export const UPLOAD_SCOPES = [
  "document-assets",
  "site-assets",
  "user-assets",
] as const;

export const DOCUMENT_ASSET_KINDS = [
  "government-emblem",
  "company-logo",
  "authorized-signature",
  "official-seal",
] as const;

export const SITE_ASSET_KINDS = [
  "logo-light",
  "logo-dark",
  "login-logo",
  "favicon",
  "social-share-image",
] as const;

export type UploadScope = (typeof UPLOAD_SCOPES)[number];
export type DocumentAssetKind = (typeof DOCUMENT_ASSET_KINDS)[number];
export type SiteAssetKind = (typeof SITE_ASSET_KINDS)[number];
export type UploadKind = DocumentAssetKind | SiteAssetKind;

export const localDocumentAssetPath =
  /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|jpe?g|webp|ico)$/i;

export const isUploadScope = (value: string): value is UploadScope =>
  UPLOAD_SCOPES.includes(value as UploadScope);

export const isAllowedUploadKind = (
  scope: UploadScope,
  value: string,
): value is UploadKind =>
  scope === "user-assets"
    ? ["authorized-signature", "official-seal"].includes(value)
    : scope === "document-assets"
      ? DOCUMENT_ASSET_KINDS.includes(value as DocumentAssetKind)
      : SITE_ASSET_KINDS.includes(value as SiteAssetKind);
