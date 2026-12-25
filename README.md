# VDS TDS Management

VDS TDS Management is a web application for managing VAT deducted at source (VDS) and tax deducted at source (TDS) in Bangladesh. It brings supplier invoices, withholding assessments, treasury challans, and issued tax documents into one workspace.

[Features](#features) · [Stack and tools](#stack-and-tools) · [Local development](#local-development) · [Seed the first administrator](#seed-the-first-administrator) · [Project structure](#project-structure) · [Deployment](#deployment) · [CI and pull requests](#ci-and-pull-requests)

## Features

| Area                    | What you can do                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| VDS and TDS assessments | Record supplier invoices and calculate deductions using configured VAT and tax rates.                                     |
| Suppliers and VAT codes | Maintain supplier details and the VAT codes used in assessments.                                                          |
| Treasury challans       | Manage challans linked to VDS and TDS records.                                                                            |
| Tax documents           | Issue numbered Mushak 6.6 and TDS certificates, retain snapshots of issued documents, and share or download them as PDFs. |
| Reports                 | Review dashboard totals, export assessment records to Excel, and preview or download the TDS return form.                 |
| Administration          | Manage users and permissions, view login history and activity logs, and configure company, site, and document settings.   |

## Stack and tools

| Layer                    | Technologies                                                 | Role in this project                                                  |
| ------------------------ | ------------------------------------------------------------ | --------------------------------------------------------------------- |
| Runtime and dependencies | Node.js 24, npm                                              | Node.js version used in CI and lockfile-based installs with `npm ci`. |
| Web application          | Next.js 16 App Router, React 19, TypeScript 5                | Pages, layouts, API route handlers, and typed application code.       |
| UI and styling           | Tailwind CSS 4, PostCSS, shadcn/ui, Radix UI, Lucide, Motion | Styling, reusable components, icons, and animation.                   |
| Client data and forms    | TanStack Query, Axios, React Hook Form, Zod                  | Request caching, HTTP calls, form state, and validation.              |
| Persistence              | MongoDB, Mongoose                                            | Domain models and database queries.                                   |
| Authentication           | jose, jsonwebtoken, bcryptjs                                 | JWT verification and signing, with password hashing.                  |
| PDF and Excel            | html2canvas-pro, jsPDF, ExcelJS                              | PDF downloads generated in the user's browser and `.xlsx` exports.    |
| Email                    | Nodemailer and SMTP                                          | Password reset email delivery.                                        |
| Code quality and CI      | ESLint, Prettier, GitHub Actions                             | Linting, formatting, and pull request verification.                   |

See [package.json](package.json) for the full dependency list and [package-lock.json](package-lock.json) for the resolved versions.

## Architecture

Pages and API handlers run in the same Next.js application. The browser calls the same-origin API through Axios. The Next.js proxy authenticates protected API requests, and route handlers check permissions and validate input before invoking domain services.

```mermaid
flowchart LR
    UI["React pages and forms"] --> Client["TanStack Query and Axios"]
    Client --> API["Next.js API routes"]
    API --> Domain["Domain services"]
    Domain --> DB[("MongoDB via Mongoose")]
    UI --> PDF["Browser PDF download"]
    Domain --> Files["Uploaded assets"]
    Domain --> Mail["SMTP"]
```

## Local development

Use Node.js 24 and npm to match CI. Have a MongoDB connection URI for a development database. Challan changes use transactions and require a replica set or sharded MongoDB deployment. Configure an SMTP relay if you need to test password reset emails.

From the repository root, install the locked dependencies and copy the environment template. Run the copy command once on a fresh checkout.

```bash
npm ci
cp .env.example .env
```

In PowerShell, use `Copy-Item .env.example .env` for the copy step.

Set `MONGODB_URI` and generate a new `JWT_ACCESS_TOKEN_SECRET` for each environment with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Set `SMTP_*` to bootstrap password recovery, account email verification, or optional administrator sign-in codes. Administrators can override the environment configuration in **Settings → SMTP**. Disabling outgoing email pauses certificate delivery and account emails. When administrator sign-in codes are required, SMTP must stay enabled and the connection is verified on save. Enter the SMTP password again after rotating `JWT_ACCESS_TOKEN_SECRET` if it was saved through the settings page. The example uses port `3000` and the `Asia/Dhaka` timezone.

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000) and sign in with an existing development account. On a fresh database, [seed the first administrator](#seed-the-first-administrator).

### Environment variables

Use [.env.example](.env.example) for the sample values and [src/config/env.ts](src/config/env.ts) for the names read by the application. Keep secrets in your local `.env` or the deployment environment.

| Variables                                                         | Purpose                                                                                                                                                                                                           |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`                                                     | MongoDB connection string. Provide it for the build and the running application.                                                                                                                                  |
| `APP_NAME`, `TIMEZONE`                                            | Default site name and application timezone.                                                                                                                                                                       |
| `APP_URL`, `API_BASE_URL`                                         | Application origin and API URL. Use the public HTTPS origin for `APP_URL` and the same URL with `/api` appended for `API_BASE_URL`.                                                                               |
| `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_BIN`                  | Default legal company name, address, and BIN used by Company Settings.                                                                                                                                            |
| `JWT_ACCESS_TOKEN_SECRET`                                         | Access-token signing secret. Generate it from at least 32 random bytes.                                                                                                                                           |
| `JWT_ACCESS_TOKEN_EXPIRES_IN`, `JWT_REFRESH_TOKEN_EXPIRES_IN`     | Access and refresh lifetimes in seconds, up to 900 and 604800 respectively.                                                                                                                                       |
| `TRUSTED_CLIENT_IP_HEADER`                                        | Optional canonical client IP header. Set it only when trusted ingress overwrites it with one validated IP and prevents direct access to the app server. Otherwise requests share the fallback network rate limit. |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`                         | Credentials for `npm run seeder`. Use a reachable mailbox and a password with at least 8 characters, including uppercase, lowercase, a number, and a special character.                                           |
| `BCRYPT_SALT_ROUNDS`                                              | Password hashing cost.                                                                                                                                                                                            |
| `ADMIN_LOGIN_OTP_ENABLED`                                         | Defaults to `false`. Set to `true` and configure SMTP to require email verification codes on new administrator sign-ins.                                                                                          |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | SMTP relay and optional credentials. Use `SMTP_USER` exactly as shown here.                                                                                                                                       |
| `EMAIL_FROM_NAME`, `EMAIL_FROM_ADDRESS`                           | Sender identity for outgoing email.                                                                                                                                                                               |
| `CHROME_EXECUTABLE_PATH`                                          | Optional executable path for server-side PDF API consumers. The in-app Download PDF buttons work without it.                                                                                                      |
| `UPLOADS_DIR`                                                     | Writable directory for uploaded assets. On a standard local Node.js run it defaults to `uploads/`.                                                                                                                |

### Seed the first administrator

Set `MONGODB_URI`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD` in your `.env` or deployment environment. Point `MONGODB_URI` to the database that needs its first administrator. Use an email address you can access and a password of at least 8 characters and at most 72 bytes, with uppercase, lowercase, a number, and a special character.

Run the command from the repository root. The seeder connects directly to MongoDB and can run before you start the application.

```bash
npm run seeder
```

The command creates the Super Admin role and account. If the database already has an administrator or the email is in use, the command exits with an error. After setup succeeds, sign in at `/login` with the configured email and password. If email OTP is enabled, use the code sent to the administrator's inbox.

### Local MongoDB for challans

Challan creation, editing, and deletion use a transaction to keep the challan and its assessment links in sync. For an existing Windows development service bound to `127.0.0.1:27017`, back up `mongod.cfg` and add the following top-level setting. Keep the existing data directory and network settings.

```yaml
replication:
  replSetName: rs0
```

Restart the MongoDB service from an Administrator PowerShell using `Restart-Service MongoDB`. Connect with `mongosh "mongodb://127.0.0.1:27017/admin?directConnection=true"` and initialize the single-member replica set once.

```js
rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] });
```

Once the member is primary, use the same database name in `MONGODB_URI` with `?replicaSet=rs0` and restart the app. [MongoDB standalone conversion guide](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/)

### npm commands

| Command                | Purpose                                                               |
| ---------------------- | --------------------------------------------------------------------- |
| `npm ci`               | Install the dependency versions in the lockfile.                      |
| `npm run dev`          | Start the development server with hot reload.                         |
| `npm run lint`         | Run ESLint.                                                           |
| `npm run build`        | Type-check the application and create a production build in `.next/`. |
| `npm run start`        | Serve the production build.                                           |
| `npm run format:check` | Check project formatting with Prettier.                               |
| `npm run format`       | Apply Prettier formatting across the project.                         |

## Project structure

```text
.
├── .github/workflows/check.yml   # Pull request checks
├── public/                       # Static assets and bundled Kalpurush font
├── src/
│   ├── app/
│   │   ├── (application)/         # Workspace pages and layouts
│   │   ├── (auth)/                # Sign-in pages
│   │   ├── api/                   # App Router API handlers
│   │   └── share/                 # Shared Mushak 6.6 and TDS certificate views
│   ├── components/                # Reusable UI, site components, and guards
│   ├── config/                    # Environment, database, and HTTP client setup
│   ├── constants/                 # Permissions and shared constants
│   ├── context/                   # Authentication and site settings state
│   ├── emails/                    # Password reset email template
│   ├── errors/                    # API error types
│   ├── helpers/                   # Permissions, activity logging, and email helpers
│   ├── hooks/                     # Shared React hooks
│   ├── interface/                 # Shared TypeScript interfaces
│   ├── lib/                       # Shared utilities
│   ├── modules/                   # Domain services, models, validation, and PDF rendering
│   ├── providers/                 # Query, theme, and application providers
│   ├── proxy/                     # API authentication logic
│   ├── proxy.ts                   # Next.js API request entry point
│   ├── services/                  # Client API wrappers
│   └── shared/                    # API responses and error handling
└── uploads/                      # Default local asset directory
```

### Configuration files

| File                                                                                    | Responsibility                                                                                      |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [package.json](package.json) and [package-lock.json](package-lock.json)                 | Dependencies, npm scripts, and reproducible installs.                                               |
| [next.config.ts](next.config.ts)                                                        | Next.js build and runtime configuration, including the React Compiler.                              |
| [tsconfig.json](tsconfig.json) and [tsconfig.verify.json](tsconfig.verify.json)         | TypeScript configuration, including the `@/` source alias and a source-focused verification config. |
| [postcss.config.mjs](postcss.config.mjs) and [src/app/globals.css](src/app/globals.css) | Tailwind processing, shared styles, themes, and font definitions.                                   |
| [components.json](components.json)                                                      | shadcn/ui component generation settings and aliases.                                                |
| [eslint.config.mjs](eslint.config.mjs) and [.prettierrc](.prettierrc)                   | Lint and formatting configuration.                                                                  |
| [.env.example](.env.example) and [.gitignore](.gitignore)                               | Sample environment values and exclusions for credentials, generated files, and runtime assets.      |
| [.github/workflows/check.yml](.github/workflows/check.yml)                              | GitHub Actions pull request and merge queue checks.                                                 |

### Main routes

| Area                      | UI                                                     | API                                                                                     |
| ------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Account and dashboard     | `/login`, `/account`, `/dashboard`                     | `/api/auth/*`, `/api/dashboard`                                                         |
| Suppliers and VAT codes   | `/suppliers`, `/vat-codes`                             | `/api/supplier`, `/api/vat-code`                                                        |
| Assessments and reporting | `/vds-tds`                                             | `/api/vds-tds`, `/api/vds-tds/report`, `/api/vds-tds/export`, `/api/vds-tds/tds-return` |
| Challans and documents    | `/challans`, `/tax-documents`                          | `/api/challan`, `/api/tax-document`                                                     |
| Shared certificates       | `/share/mushak/6.6`, `/share/tds-certificate`          | `/api/public/tax-document/[id]`                                                         |
| Administration            | `/users`, `/roles`, `/activity-logs`, `/login-history` | `/api/user`, `/api/role`, `/api/activity-log`, `/api/login-history`                     |

## Deployment

The repository uses the standard Next.js Node.js server. The API routes, MongoDB access, and server-side PDF rendering require a Node.js runtime after the build. A self-hosted Linux server or a Node.js hosting service can run the commands below. [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)

### Build and start

1. Choose the release commit and configure the deployment environment, including the MongoDB URI, JWT secrets, public HTTPS URL, and SMTP settings.
2. The **Download PDF** buttons for Mushak 6.6, TDS certificates, and the TDS Return generate image-based PDFs in the user's browser. For selectable text, use the certificate's print button or open the standalone TDS Return preview at `/api/vds-tds/tds-return` and use the browser's **Print → Save as PDF** option.
3. Point `UPLOADS_DIR` to a persistent writable volume. The app process needs read and write access, and all instances that serve uploads need access to the same files.
4. From the repository root, install dependencies, build, and start the application.

```bash
npm ci
npm run build
npm run start
```

The build downloads Geist fonts through `next/font`, so allow outbound access to Google Fonts during the build. On a self-hosted server, run the app under a process supervisor and route HTTPS traffic through a reverse proxy. The app listens on port `3000` by default. [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)

Before enabling `ADMIN_LOGIN_OTP_ENABLED`, verify that every administrator has a reachable email address and that SMTP delivery works. Administrators with a legacy placeholder address need their record corrected by an authorized database operator first. Account holders change their own recovery address through the verification flow in Account Settings.

Generate external links from the issued document register. Links expire after 24 hours, and replacing or revoking a link invalidates the previous one. Issue a document for one supplier to share it externally. For older certificates with remote image URLs, re-upload the assets locally before issuing a replacement certificate.

### Deployment files and runtime data

| Path or resource                                      | Deployment role                                                                                                                                                                               |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`, `package-lock.json`, `next.config.ts` | Inputs for dependency installation, the Next.js build, and the start command.                                                                                                                 |
| `src/`, `public/`                                     | Application source and static assets.                                                                                                                                                         |
| `.next/`                                              | Generated production build for the release.                                                                                                                                                   |
| Host environment or local `.env`                      | Configuration and secrets supplied to the build and runtime.                                                                                                                                  |
| MongoDB database                                      | Stores application records, roles, settings, and issued-document snapshots.                                                                                                                   |
| `UPLOADS_DIR`                                         | Stores runtime-uploaded site and document assets. Include it alongside MongoDB in the backup plan.                                                                                            |
| Chrome or Chromium                                    | Optional for integrations that call the server-side PDF API directly. For those integrations, install a sandboxed browser in the app runtime and give it access to the fixed HTTPS `APP_URL`. |
| `.github/workflows/check.yml`                         | Verifies pull requests. Deployment is configured on the host.                                                                                                                                 |

On Vercel, the current upload code falls back to temporary storage unless `UPLOADS_DIR` is provided. A production deployment that uses uploads needs persistent storage, and PDF generation still requires a compatible browser executable. [Vercel Functions runtime and filesystem](https://vercel.com/docs/functions/runtimes#file-system-support)

After deployment, sign in and verify that the dashboard can read MongoDB, an uploaded asset remains accessible after a restart, a sample certificate downloads as a PDF, and a filtered assessment list exports to Excel. Verify password reset delivery when SMTP is enabled.

## CI and pull requests

The [Check workflow](.github/workflows/check.yml) runs on pull requests and merge queue entries. It uses Node.js 24, installs dependencies with `npm ci`, runs ESLint, and builds with the sample environment. The build also runs TypeScript checks.

Pull requests targeting `master` must be current with the target branch and pass the **Lint and build** check before merging. Run `npm run lint` and `npm run build` locally before opening a PR.
