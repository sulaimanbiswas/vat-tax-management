# VDS TDS Management Security Audit

**Review date** 13 December 2026  
**Repository revision** `e4c1328`  
**Method** Static review of application source, checked-in configuration, the dependency lockfile, and selected published advisories. The review covered authentication, authorization, public sharing, PDF rendering, uploads, audit records, and resource limits.

No tests, builds, scanners, or requests to the running application were executed. Live environment values, the deployed platform, reverse proxy rules, and network controls were outside the review. Deployment-dependent findings state the conditions that affect their severity.

## Findings at a glance

| ID  | Severity                          | Finding                                                                               |
| --- | --------------------------------- | ------------------------------------------------------------------------------------- |
| 01  | Critical, deployment-dependent    | The lockfile pins Next.js and Sharp to versions covered by critical vendor advisories |
| 02  | Critical, configuration-dependent | Authentication accepts known JWT placeholder secrets if deployed as configured        |
| 03  | High                              | Password recovery uses weak OTP controls and can save an unusable password            |
| 04  | High                              | Existing sessions survive password changes and recovery                               |
| 05  | High                              | A stolen session can change the account recovery address                              |
| 06  | High                              | Public certificate links expose sensitive records and reusable signature assets       |
| 07  | High, deployment-dependent        | The PDF renderer can make server-side requests to stored asset URLs                   |
| 08  | Medium                            | Account creation returns the new user's password hash                                 |
| 09  | Medium                            | Login leaks account state and lacks application-level throttling                      |
| 10  | Medium                            | PDF, query, export, and upload operations lack resource limits                        |
| 11  | Medium                            | Login records can be rewritten and client IP attribution can be spoofed               |
| 12  | Low                               | API errors can expose database and infrastructure details                             |
| 13  | Low, reachability unverified      | ExcelJS pulls in an affected UUID package                                             |

## Findings and remediation

### 01 · Next.js and Sharp need security updates

The manifest and lockfile pin Next.js to `16.2.10`. Next.js also resolves Sharp `0.34.5`. The checked-in configuration leaves Cache Components disabled by default and does not disable image optimization. The relevant production conditions are the host filesystem, the image optimization runtime, and any platform controls in front of the app. [Manifest](package.json) · [Next.js lock entry](package-lock.json#L9583) · [Sharp lock entry](package-lock.json#L11231) · [Next.js configuration](next.config.ts)

- **Windows filesystem.** The pinned Next.js version is in the affected range for a critical remote code execution advisory covering Windows-hosted applications without Cache Components. The advisory lists `16.3.3` as its 16.x fix. [Vercel advisory GHSA-p293-qw3h-jr36](https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36)
- **glibc-based Linux.** The pinned Next.js and Sharp versions are below the vendor's fixes for a critical image optimization issue. This applies where the affected optimizer is reachable and uses the affected runtime. Vercel lists Next.js `16.4.1` and Sharp `0.35.5` as fixes for this advisory. [Vercel advisory GHSA-2464-fhr4-w9xw](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw)

**Remediation.** Upgrade to a supported, patched stable Next.js release. Vercel lists `16.5.1` as its latest stable release at review time. Refresh the lockfile and verify the resolved Sharp version in the deployed artifact where Next.js image optimization is used. Independently verify the session inside protected route handlers. The current handlers trust identity and permission headers populated by Proxy, which makes Proxy a single point of failure for authentication. [Vercel release v16.5.1](https://github.com/vercel/next.js/releases/tag/v16.5.1) · [Proxy](src/proxy.ts) · [Permission helper](src/helpers/checkPermission.ts)

### 02 · JWT configuration accepts known placeholders

The environment template contains predictable JWT secrets, and the configuration module reads them without runtime validation. Proxy accepts impersonation tokens whenever an impersonation secret is set. Its validation checks the signature and account ID but requires neither an expiry claim nor impersonation-specific claims. A deployment using a sample signing secret could allow account impersonation, including access as an administrator. The live secret values are unverified. [Environment template](.env.example#L24) · [Environment configuration](src/config/env.ts#L15) · [JWT verification](src/proxy/auth.proxy.ts#L23)

**Remediation.** Reject missing, placeholder, weak, or reused signing secrets at production startup. Disable impersonation unless explicitly configured. If the feature is required, enforce short expiry, intended issuer and audience, token purpose, and audit attribution to both the administrator and the impersonated account. If a deployment used sample signing secrets, rotate them and invalidate tokens signed with them. Use the web seed endpoint only during bootstrap. It is disabled when either setup variable is absent and can restore super-admin permissions while enabled. [Seed handler](src/app/api/seed/route.tsx#L10)

### 03 · Weak OTP controls and double hashing break safe account recovery

The reset flow generates a six-digit code with `Math.random()`, stores the code in plaintext, and has a five-minute expiry. The request and reset routes have no application-level account or IP limits, and the code check and consumption occur in separate database operations. Unrestricted requests can repeatedly replace codes and send email. Separately, the reset service hashes the new password and then calls a save hook that hashes it again. That can consume a valid code, return success, and leave the new password unusable for normal login. [Recovery service](src/modules/auth/auth.service.ts#L155) · [OTP request handler](src/app/api/auth/forgot-password/route.ts) · [Reset handler](src/app/api/auth/reset-password/route.ts) · [User save hook](src/modules/user/user.model.ts#L164)

**Remediation.** Prefer a high-entropy random reset token. If a six-digit code is required, use a cryptographically secure generator, store a keyed digest, and cap issuance and verification attempts per account and trusted client IP. Atomically consume the credential, persist a single password hash, and invalidate existing sessions. Apply one password policy across account creation, change, and recovery. [OWASP Forgot Password guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)

### 04 · Password changes leave existing sessions usable

Login stores the refresh JWT as a raw bearer credential in the user record. Refresh reuses it and issues an access token without rotating the refresh credential. Password change and reset update `passwordChangedAt` without clearing the refresh credential, and Proxy does not check token issuance against that timestamp. A stolen refresh token can continue minting access tokens after a password change until it expires or is replaced or revoked. Logout clears the stored refresh token and cookies, while a copied access token remains usable until its own expiry. [Login and logout service](src/modules/auth/auth.service.ts#L66) · [Token refresh and password change](src/modules/auth/auth.service.ts#L215) · [Proxy validation](src/proxy/auth.proxy.ts#L34)

**Remediation.** Store refresh-token digests in revocable session records, rotate refresh tokens on use, and revoke sessions on password reset and change. Bind access tokens to a session with server-side revocation or enforce a session version on protected requests. [OWASP Session Management guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

### 05 · The recovery email can be changed with a session alone

The profile endpoint updates the email used for login and password recovery after checking only the existing session, input format, and uniqueness. It has no step-up authentication, confirmation of the new mailbox, or notice to the old mailbox. Someone with a stolen session can redirect the account's recovery email. The weak recovery implementation in Finding 03 currently affects the effectiveness of that recovery path. [Profile endpoint](src/app/api/auth/me/route.ts#L27) · [Profile update](src/modules/auth/auth.service.ts#L265) · [Profile validation](src/modules/auth/account.validation.ts#L3)

**Remediation.** Require recent reauthentication for email changes. Stage the change until the new address is verified, notify the old address, and revoke other sessions when the change takes effect. Require stronger verification for administrator accounts. [OWASP Authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#changing-a-users-registered-email-address)

### 06 · Public document links disclose sensitive data and assets

Issued Mushak 6.6 and TDS documents are available as JSON and PDF to anyone who has the database ID. There is no independent share credential, expiration, or per-link revocation. The JSON includes issuer and recipient snapshots, which can contain contact details, supplier addresses and tax identifiers, invoice and tax amounts, and internal source record IDs. Signature and seal images are served through a public upload route with a one-year immutable cache policy. A forwarded or leaked link can expose document data, and a disclosed asset URL can outlive the document link. [Public document route](src/app/api/public/tax-document/%5Bid%5D/route.ts) · [Public document fields](src/modules/tax-document/tax-document.service.ts#L582) · [Recipient snapshot](src/modules/tax-document/tds-snapshot.ts#L35) · [Asset policy](src/app/api/uploads/%5Bscope%5D/%5Bfilename%5D/route.ts)

**Remediation.** Use explicit, high-entropy share credentials with expiry and revocation, scoped to a single document and recipient where appropriate. Let each share expose only fields needed for the issued certificate. Return `Cache-Control: private, no-store` and a restrictive referrer policy across share pages and document data. Serve signature and seal assets under the same authorization or embed them in the rendered document.

### 07 · PDF rendering trusts stored external image URLs

Authorized settings or user managers can save HTTP(S) image URLs that appear in document snapshots. The public PDF route opens a share page in server-side Chromium, which loads those assets without a request allowlist or egress policy in the application. A person able to set an asset URL used in an issued document could cause requests from the renderer to destinations reachable by the server. The route can also fall back to a request-derived origin if both configured origins are absent. The impact of that fallback depends on how the deployment handles the host header. On Linux the code disables Chromium's sandbox, increasing the impact of a browser compromise. [Document asset validation](src/modules/document-settings/document-settings.validation.ts#L5) · [User asset validation](src/modules/user/user.validation.ts#L3) · [Mushak share image rendering](src/app/share/mushak/6.6/page.tsx#L350) · [PDF route](src/app/api/public/tax-document/%5Bid%5D/pdf/route.ts#L18) · [Chromium launch](src/modules/pdf/pdf.service.ts#L58)

**Remediation.** Require a validated, fixed application origin. Render from approved local assets or a dedicated asset origin. Enforce an outbound allowlist on every browser request and redirect, and deny access to internal services from the renderer. Run a patched, sandboxed browser as an unprivileged process with isolated network access. [OWASP SSRF Prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)

### 08 · User creation returns the password hash

The user creation service returns `toObject()` from the newly created document, and the route sends that object as response data. The model hashes the password on save. Its query-level `select: false` setting does not remove the password field from the already-created document. The hash can be exposed to the caller, response logging, and browser tooling. [Creation route](src/app/api/user/route.ts#L16) · [User creation service](src/modules/user/user.service.ts#L18) · [Password field](src/modules/user/user.model.ts#L42)

**Remediation.** Build the response from a field allowlist and exclude password hashes, refresh credentials, and recovery metadata from all user serializers. Review whether response bodies from this endpoint were captured in logs or monitoring.

### 09 · Login identifies accounts and accepts unlimited attempts

The login service appends user lookup errors, such as unknown account or suspended status, while incorrect passwords return a generic message. Forgot-password also returns a distinct response for an unknown email. Login logs failures but does not limit attempts in the application. Those behaviors can reveal account identifiers and states, and increase exposure to credential stuffing where the gateway lacks throttling. Account creation and recovery currently accept passwords as short as six characters. [Login error handling](src/modules/auth/auth.service.ts#L20) · [Account lookup](src/modules/user/user.service.ts#L105) · [Recovery lookup](src/modules/auth/auth.service.ts#L155) · [Authentication schema](src/modules/auth/auth.validation.ts) · [User creation schema](src/modules/user/user.validation.ts#L28)

**Remediation.** Return uniform authentication and recovery responses, align response timing where practical, and enforce progressive limits per account and trusted client IP. Require MFA for privileged accounts and apply a consistent password policy. [OWASP Authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

### 10 · Expensive requests lack resource limits

Each accepted public PDF request launches a fresh Chromium instance. The route sets a duration and the renderer has navigation timeouts, but the application has no per-share throttle, matching-request deduplication, or shared concurrency limit. Several authenticated list APIs pass raw search input as MongoDB regular expressions and use a pagination helper without a maximum page size. The assessment export loads all matching rows and builds the workbook in memory. The upload route parses multipart input before feature-level authorization and checks its 2 MiB image limit after reading the file into memory. These paths increase CPU, memory, and disk pressure during repeated or concurrent requests. [PDF route](src/app/api/public/tax-document/%5Bid%5D/pdf/route.ts#L10) · [Renderer](src/modules/pdf/pdf.service.ts#L58) · [Search query](src/modules/vds-tds/vds-tds.service.ts#L106) · [Pagination helper](src/helpers/paginationHelper.ts#L18) · [Export route](src/app/api/vds-tds/export/route.ts#L37) · [Upload route](src/app/api/asset-upload/route.ts#L15) · [Upload service](src/modules/upload/upload.service.ts#L67)

**Remediation.** Limit rendering concurrency and rate, and deduplicate jobs. Cap authenticated pagination and export sizes, escape and bound literal search input, and set query deadlines. Limit request bodies before multipart parsing and apply upload quotas and retention for unused assets.

### 11 · Login history has weak integrity guarantees

The login-history update endpoint lets anyone with the update permission edit recorded actions, outcomes, and client metadata for any login event. The IP tracking helper accepts several forwarding headers without a configured trust boundary, so attribution depends on the ingress proxy removing caller-supplied values. The login-history edit route itself has no activity-log wrapper. [Login-history update](src/app/api/login-history/%5Bid%5D/route.ts#L40) · [Editable fields](src/modules/login-history/login-history.validation.ts) · [IP tracking](src/helpers/getTrackingInfo.ts#L19)

**Remediation.** Make source security events append-only. Record annotations separately with an actor and timestamp. Accept a canonical IP header only from trusted ingress and configure the proxy to overwrite it. Treat user-agent and device metadata as client-reported.

### 12 · API errors can disclose internal details

The shared error handler sends generic exception messages and may pass raw error objects to the JSON response. The password-recovery service also appends mail transport errors to public API messages. This can expose operational details, including database validation values or mail infrastructure information. [Global error handler](src/shared/globalErrorHandler.ts) · [Mail error handling](src/modules/auth/auth.service.ts#L174)

**Remediation.** Return generic production errors with a correlation ID. Log detailed diagnostics server-side and redact credentials, tokens, connection strings, and personal data.

### 13 · The lockfile includes an affected transitive UUID version

ExcelJS `4.4.0` pulls in `uuid` `8.3.2`, an affected version under CVE-2026-41907. The advisory concerns specific UUID generation methods when supplied an output buffer. The reviewed application uses ExcelJS for spreadsheet export, and application reachability for the affected methods remains unverified. [ExcelJS lock entry](package-lock.json#L7000) · [UUID lock entry](package-lock.json#L12506) · [GitHub advisory](https://github.com/advisories/GHSA-w5hq-g745-h8pq)

**Remediation.** Update or replace the parent package when a compatible fix is available, and track lockfile advisories in CI. The current workflow runs lint and build checks. [CI workflow](.github/workflows/check.yml)

## Remediation order

1. Patch Next.js and Sharp, confirm the deployed runtime and ingress, and verify that production JWT secrets are unique and securely generated.
2. Restore safe password recovery, add throttling, bind email changes to reauthentication, and revoke compromised sessions reliably.
3. Scope document shares and sensitive assets to authorized recipients, and isolate the PDF renderer.
4. Remove credential fields from responses, bound resource usage, and strengthen audit-log integrity and error handling.
