# Windows VPS Deployment Guide — VDS TDS Management

## Next.js (16.5.1) + MongoDB + IIS (Reverse Proxy + SSL) + PM2

এই গাইডটি **VDS TDS Management** প্রজেক্টটিকে **Windows Server 2022 / 2019 VPS**-এ খুব সহজে ও নিরাপদভাবে Live করার জন্য ধাপে ধাপে সাজানো হয়েছে।

> [!IMPORTANT]
> **শুরু করার আগে এই ৪টি তথ্য ঠিক করে নিন** (পুরো গাইডে এগুলো ব্যবহার হবে):
>
> - **Domain:** `example.com` (আপনার আসল domain বসান, যেমন `tds.yourcompany.com`)
> - **VPS Public IP:** `YOUR_VPS_PUBLIC_IPV4`
> - **App Folder Name:** `vds-tds`
> - **MongoDB Database & User:** DB = `vds_tds_db`, User = `vdstds_user`, Password = শক্তিশালী পাসওয়ার্ড (বিশেষ চিহ্ন `@`, `:`, `/` না রাখলে URI encoding-এর ঝামেলা হবে না)

---

## 0. সার্ভার কীভাবে কাজ করবে (Architecture)

```text
User Browser (HTTPS: 443)
        │
        ▼
  IIS + Win-ACME SSL (Port 80/443)
        │  (Reverse Proxy: ARR + URL Rewrite)
        ▼
  Next.js App via PM2 (127.0.0.1:3000)
        ├──► MongoDB Service (127.0.0.1:27017, Auth Enabled)
        ├──► Persistent Uploads (C:\Hosting\Data\uploads)
        └──► Headless Edge/Chrome (PDF Export এর জন্য)
```

---

## ধাপ ১: প্রয়োজনীয় সফটওয়্যার ডাউনলোড ও ইনস্টল

VPS-এ **Administrator** হিসেবে RDP করে নিচের সফটওয়্যারগুলো ইনস্টল করুন:

1. **Node.js LTS (v20 বা v22)** — [nodejs.org](https://nodejs.org/en/download)
2. **Git for Windows** — [git-scm.com](https://git-scm.com/download/win)
3. **MongoDB Community Server (MSI)** — [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
   - ইনস্টল করার সময় **Complete** বেছে নিন এবং **"Install MongoD as a Service"** (Network Service, Service Name: `MongoDB`) টিক রাখুন।
4. **MongoDB Shell (`mongosh`)** — [mongodb.com/try/download/shell](https://www.mongodb.com/try/download/shell) (PATH-এ বা MongoDB bin ফোল্ডারে রাখুন)
5. **MongoDB Database Tools** (Backup-এর `mongodump`/`mongorestore` এর জন্য) — [mongodb.com/try/download/database-tools](https://www.mongodb.com/try/download/database-tools)
6. **IIS URL Rewrite 2.1** — [iis.net/downloads/microsoft/url-rewrite](https://www.iis.net/downloads/microsoft/url-rewrite)
7. **IIS Application Request Routing (ARR 3.0)** — [iis.net/downloads/microsoft/application-request-routing](https://www.iis.net/downloads/microsoft/application-request-routing) _(আগে URL Rewrite, পরে ARR ইনস্টল করবেন)_
8. **Win-ACME (Free Let's Encrypt SSL)** — [win-acme.com](https://www.win-acme.com/) _(ZIP ডাউনলোড করে `C:\Hosting\Tools\win-acme` ফোল্ডারে রাখবেন)_
9. **Google Chrome বা Microsoft Edge** (PDF Export-এর জন্য — Windows Server-এ Edge আগে থেকেই থাকলে আলাদা Chrome না লাগতেও পারে; নিচে ধাপ ৫-এ যাচাই করা আছে)

সব ইনস্টল শেষে **নতুন Administrator PowerShell** খুলে চেক করুন:

```powershell
node -v
npm -v
git --version
mongosh --version
```

---

## ধাপ ২: IIS ইনস্টল ও ফোল্ডার তৈরি

**Administrator PowerShell**-এ নিচের কমান্ডগুলো চালান:

```powershell
Install-WindowsFeature Web-Server -IncludeManagementTools
Install-WindowsFeature Web-WebSockets,Web-Http-Logging,Web-Request-Monitor,Web-Filtering,Web-Stat-Compression,Web-Dyn-Compression
Set-Service W3SVC -StartupType Automatic
Start-Service W3SVC
```

ফোল্ডার স্ট্রাকচার তৈরি করুন:

```powershell
New-Item -ItemType Directory -Force `
  C:\Hosting\Apps, `
  C:\Hosting\Proxy\vds-tds, `
  C:\Hosting\Data\uploads, `
  C:\Hosting\Logs, `
  C:\Hosting\Backups, `
  C:\Hosting\Scripts, `
  C:\Hosting\Tools\win-acme
```

> [!NOTE]
>
> - `C:\Hosting\Apps\vds-tds` → প্রজেক্ট কোড, `.env.production.local`, `.next`, `node_modules`
> - `C:\Hosting\Proxy\vds-tds\web.config` → IIS শুধু এই ফোল্ডারটি দেখবে (Source code বা `.env` কখনোই IIS-এর public folder-এ রাখবেন না)
> - `C:\Hosting\Data\uploads` → ইউজারের আপলোড করা ফাইল (কোড আপডেট করলেও এই ফাইলগুলো নিরাপদ থাকবে)

ব্রাউজারে `http://localhost` খুলে IIS Welcome Page আসছে কি না দেখে নিন। (এখন **URL Rewrite** ও **ARR 3.0** ইনস্টল না করে থাকলে ইনস্টল করে নিন।)

---

## ধাপ ৩: MongoDB চালু ও পাসওয়ার্ড সেট করা

1. MongoDB সার্ভিস চালু আছে কি না দেখুন ও Shell খুলুন:

```powershell
Get-Service MongoDB
Set-Service MongoDB -StartupType Automatic
Start-Service MongoDB
mongosh
```

2. `mongosh`-এর ভেতর নিচের কোড চালিয়ে Admin এবং App User তৈরি করুন:

```javascript
use admin
db.createUser({
  user: "serveradmin",
  pwd: passwordPrompt(),
  roles: [{ role: "root", db: "admin" }]
})

use vds_tds_db
db.createUser({
  user: "vdstds_user",
  pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "vds_tds_db" }]
})
exit
```

3. এখন Authentication চালু করতে `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg` ফাইলটি Administrator PowerShell দিয়ে খুলুন:

```powershell
notepad "C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg"
```

_(আপনার MongoDB ভার্সন `7.0` বা `8.0` অনুযায়ী ফোল্ডার নাম দেখে নেবেন।)_

ফাইলটিতে `net:` ও `security:` অংশ এভাবে নিশ্চিত করুন (আগের duplicate key না রেখে):

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1

security:
  authorization: enabled
```

4. MongoDB রিস্টার্ট করে পাসওয়ার্ড দিয়ে লগইন টেস্ট করুন:

```powershell
Restart-Service MongoDB
mongosh --host 127.0.0.1 --username vdstds_user --authenticationDatabase vds_tds_db vds_tds_db
```

পাসওয়ার্ড দেওয়ার পর সংযুক্ত হলে `exit` লিখে বেরিয়ে আসুন।

### ৩.১ পুরোনো পাসওয়ার্ড বাদ দিয়ে নতুন পাসওয়ার্ড সেট/রিসেট করা (প্রয়োজন হলে)

যদি আগেই কোনো পাসওয়ার্ড দেওয়া থাকে এবং সেটা বাদ দিয়ে নতুন পাসওয়ার্ড সেট করতে চান, তাহলে নিচের **দুইটি পদ্ধতির যেকোনো একটি** ব্যবহার করুন:

#### পদ্ধতি ক: আগের `serveradmin` পাসওয়ার্ড মনে থাকলে (সবচেয়ে সহজ)

1. `serveradmin` দিয়ে লগইন করুন:

```powershell
mongosh --host 127.0.0.1 --username serveradmin --authenticationDatabase admin admin
```

2. `mongosh`-এর ভেতর নতুন পাসওয়ার্ড সেট করুন:

```javascript
// ১) vdstds_user-এর পাসওয়ার্ড বদলাতে চাইলে:
use vds_tds_db
db.changeUserPassword("vdstds_user", passwordPrompt())

// ২) serveradmin-এর পাসওয়ার্ডও বদলাতে চাইলে:
use admin
db.changeUserPassword("serveradmin", passwordPrompt())

exit
```

#### পদ্ধতি খ: আগের পাসওয়ার্ড ভুলে গেলে বা পুরোনো user/password একদম মুছে নতুন করে দিতে চাইলে

1. `mongod.cfg` ফাইল খুলুন:

```powershell
notepad "C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg"
```

2. সাময়িকভাবে `security:` অংশটুকু এভাবে `#` দিয়ে বন্ধ করে সেভ করুন:

```yaml
# security:
#   authorization: enabled
```

3. MongoDB রিস্টার্ট করে পাসওয়ার্ড ছাড়া `mongosh` খুলুন:

```powershell
Restart-Service MongoDB
mongosh
```

4. `mongosh`-এর ভেতর পুরোনো পাসওয়ার্ড বদলান (অথবা পুরোনো user ডিলিট করে নতুন তৈরি করুন):

```javascript
// অপশন ১: সরাসরি আগের user-এর পাসওয়ার্ড রিসেট করা
use admin
db.changeUserPassword("serveradmin", passwordPrompt())

use vds_tds_db
db.changeUserPassword("vdstds_user", passwordPrompt())

// অপশন ২ (ঐচ্ছিক): আগের user পুরোপুরি বাদ দিয়ে নতুন user বানাতে চাইলে
// use vds_tds_db
// db.dropUser("vdstds_user")
// db.createUser({ user: "vdstds_user", pwd: passwordPrompt(), roles: [{ role: "readWrite", db: "vds_tds_db" }] })

exit
```

5. **অবশ্যই** `mongod.cfg`-এ গিয়ে আবার `#` সরিয়ে `security: authorization: enabled` চালু করুন, তারপর MongoDB রিস্টার্ট করে নতুন পাসওয়ার্ড টেস্ট করুন:

```powershell
Restart-Service MongoDB
mongosh --host 127.0.0.1 --username vdstds_user --authenticationDatabase vds_tds_db vds_tds_db
```

> [!IMPORTANT]
> **পাসওয়ার্ড বদলানোর পর এই ২টি জায়গাতেও নতুন পাসওয়ার্ড আপডেট করবেন:**
>
> 1. `C:\Hosting\Apps\vds-tds\.env.production.local` → `MONGODB_URI` আপডেট করে `pm2 restart vds-tds --update-env` চালাবেন।
> 2. `C:\Hosting\Scripts\mongo-backup.yml` → ব্যাকআপ URI-তে নতুন পাসওয়ার্ড বসাবেন।

---

## ধাপ ৪: প্রজেক্ট কোড আপলোড

Git দিয়ে ক্লোন করুন (অথবা আপনার কোড ZIP করে `C:\Hosting\Apps\vds-tds`-এ রাখুন — পুরোনো `node_modules` বা `.next` নেওয়ার দরকার নেই):

```powershell
cd C:\Hosting\Apps
git clone https://github.com/USERNAME/REPOSITORY.git vds-tds
cd C:\Hosting\Apps\vds-tds
```

---

## ধাপ ৫: Environment Variables (`.env.production.local`) সেটআপ

এই প্রজেক্টের জন্য **সঠিক variable নামগুলো** নিচে দেওয়া হলো। প্রথমে একটি শক্তিশালী `JWT_ACCESS_TOKEN_SECRET` তৈরি করুন:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

এবং VPS-এ Chrome বা Edge কোথায় আছে তা চেক করুন:

```powershell
@(
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ }
```

যে path-টি আউটপুটে আসবে, সেটি `CHROME_EXECUTABLE_PATH`-এ বসাবেন।

এখন `.env.production.local` ফাইল তৈরি করুন:

```powershell
notepad C:\Hosting\Apps\vds-tds\.env.production.local
```

নিচের টেমপ্লেট কপি করে আপনার আসল তথ্য বসিয়ে সেভ করুন:

```dotenv
# Application Configuration
NODE_ENV=production
APP_NAME="VDS TDS Management"
TIMEZONE=Asia/Dhaka
COMPANY_NAME="YKK Bangladesh PTE LTD"
COMPANY_ADDRESS="6-16 & 89-97, & 17A, 17B, 18, 19, 20 (Part) Extension Zone DEPZ, Ganakbari, Savar, Dhaka-1349, Bangladesh"
COMPANY_BIN="000000000-0000"

# Database Configuration (আপনার MongoDB পাসওয়ার্ড বসান)
MONGODB_URI="mongodb://vdstds_user:YOUR_DB_PASSWORD@127.0.0.1:27017/vds_tds_db?authSource=vds_tds_db"

# Domain & API Configuration (অবশ্যই https:// সহ সঠিক domain দিন)
APP_URL="https://example.com"
API_BASE_URL="https://example.com/api"

# PDF Generation (উপরের PowerShell চেক থেকে পাওয়া Edge/Chrome path বসান)
CHROME_EXECUTABLE_PATH="C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"

# Persistent Upload Folder (কোডের বাইরে নিরাপদ ফোল্ডার)
UPLOADS_DIR="C:\\Hosting\\Data\\uploads"

# Authentication Configuration
BCRYPT_SALT_ROUNDS=10
ADMIN_LOGIN_OTP_ENABLED=false

# First Super Admin Seeder (প্রথমবার Seeder চালানোর জন্য)
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="ChangeMe@12345"

# Reverse Proxy Client IP Header (নিচে IIS ARR সেটআপে X-Forwarded-For ব্যবহৃত হয়)
TRUSTED_CLIENT_IP_HEADER="x-forwarded-for"

# JWT Configuration (কমপক্ষে 32 bytes random hex দিন; উপরের node কমান্ড থেকে কপি করুন)
JWT_ACCESS_TOKEN_SECRET="REPLACE_WITH_GENERATED_RANDOM_HEX"
JWT_ACCESS_TOKEN_EXPIRES_IN=900
JWT_REFRESH_TOKEN_EXPIRES_IN=604800

# SMTP Configuration (Email/OTP ব্যবহার করলে আসল তথ্য দিন)
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your_smtp_username"
SMTP_PASS="your_smtp_password"
EMAIL_FROM_NAME="VDS TDS Management"
EMAIL_FROM_ADDRESS="noreply@example.com"
```

> [!WARNING]
> **গুরুত্বপূর্ণ ৩টি বিষয়:**
>
> 1. `APP_URL` অবশ্যই **`https://`** দিয়ে হতে হবে (`http://` হলে Production-এ PDF Export কাজ করবে না এবং `www` vs non-`www` না মিললে POST/PUT/DELETE রিকোয়েস্ট `403 Invalid request origin` দিবে)।
> 2. `SEED_ADMIN_PASSWORD` কমপক্ষে ৮ অক্ষরের হতে হবে এবং তাতে **বড় হাতের অক্ষর, ছোট হাতের অক্ষর, সংখ্যা ও একটি বিশেষ চিহ্ন** থাকতে হবে।
> 3. `JWT_ACCESS_TOKEN_SECRET` অবশ্যই নতুন Random string হতে হবে (`your_` বা `your-` দিয়ে শুরু করলে অ্যাপ স্টার্ট হবে না)।

---

## ধাপ ৬: Build, প্রথম Super Admin তৈরি ও লোকাল টেস্ট

```powershell
cd C:\Hosting\Apps\vds-tds
npm ci
npm run seeder
npm run build
```

- `npm run seeder` সফল হলে `Super Admin role and account created successfully` দেখাবে। (সেটআপ হয়ে গেলে নিরাপত্তার জন্য `.env.production.local` থেকে `SEED_ADMIN_PASSWORD` মুছে দিতে পারেন বা রেখে দিতে পারেন—একবার admin তৈরি হলে দ্বিতীয়বার আর তৈরি হবে না।)
- Build সফল হলে লোকালভাবে চালু করে দেখুন অ্যাপ ক্র্যাশ ছাড়া চলে কি না:

```powershell
npm run start -- --hostname 127.0.0.1 --port 3000
```

অন্য একটি PowerShell-এ `curl.exe -I http://127.0.0.1:3000` চালিয়ে `200 OK` বা `307` এলে প্রথম টার্মিনালে `Ctrl + C` দিয়ে বন্ধ করুন।

> [!NOTE]
> `NODE_ENV=production` থাকায় Login Cookie-তে `secure: true` সেট হয়। তাই `http://127.0.0.1:3000`-এ লগইন হবে না—ধাপ ৯-এ **HTTPS চালু হওয়ার পর** ব্রাউজারে লগইন টেস্ট করবেন।

---

## ধাপ ৭: PM2 দিয়ে অ্যাপ ২৪/৭ চালু রাখা ও Windows Reboot Auto-Start

### ৭.১ PM2 ইনস্টল ও `ecosystem.config.cjs` তৈরি

```powershell
npm install -g pm2
```

PowerShell দিয়ে সরাসরি `C:\Hosting\Apps\vds-tds\ecosystem.config.cjs` তৈরি করুন:

```powershell
@'
module.exports = {
  apps: [
    {
      name: "vds-tds",
      cwd: "C:/Hosting/Apps/vds-tds",
      script: "node_modules/next/dist/bin/next",
      args: "start --hostname 127.0.0.1 --port 3000",
      interpreter: "C:/Program Files/nodejs/node.exe",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "1500M",
      restart_delay: 5000,
      time: true,
      out_file: "C:/Hosting/Logs/vds-tds-out.log",
      error_file: "C:/Hosting/Logs/vds-tds-error.log",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
'@ | Set-Content C:\Hosting\Apps\vds-tds\ecosystem.config.cjs -Encoding UTF8
```

এবার PM2 চালু করুন ও Log Rotate সেট করুন:

```powershell
cd C:\Hosting\Apps\vds-tds
pm2 start ecosystem.config.cjs
pm2 save
pm2 status

pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 20M
pm2 set pm2-logrotate:retain 10
pm2 set pm2-logrotate:compress true
pm2 save
```

`pm2 status`-এ `vds-tds` এর স্ট্যাটাস **online** থাকতে হবে।

### ৭.২ সার্ভার রিস্টার্ট হলে নিজে থেকেই PM2 চালু হওয়া (Task Scheduler)

শুধু `pm2 save` করলে Windows রিস্টার্টের পর চালু হয় না। তাই একটি Startup Script ও Task Scheduler সেট করুন (যে Windows user দিয়ে PM2 চালিয়েছেন সেই একই user দিয়ে):

```powershell
$pm2 = (Get-Command pm2.cmd).Source
$pm2home = if ($env:PM2_HOME) { $env:PM2_HOME } else { Join-Path $env:USERPROFILE '.pm2' }
@"
@echo off
set "PATH=C:\Program Files\nodejs;%PATH%"
set "PM2_HOME=$pm2home"
call "$pm2" resurrect
"@ | Set-Content C:\Hosting\Scripts\pm2-startup.cmd -Encoding ASCII
pm2 save
```

এখন `taskschd.msc` খুলে **Create Task** করুন:

- **General Tab:**
  - Name: `PM2 Auto Startup`
  - **Run whether user is logged on or not** সিলেক্ট করুন
  - **Run with highest privileges** টিক দিন
- **Triggers Tab:** New → Begin the task: **At startup** → Delay task for: **30 seconds**
- **Actions Tab:** New → Action: **Start a program**
  - Program/script: `C:\Windows\System32\cmd.exe`
  - Add arguments: `/c C:\Hosting\Scripts\pm2-startup.cmd`
  - Start in: `C:\Hosting\Scripts`
- **Settings Tab:**
  - "Stop the task if it runs longer than..." টিকটি **তুলে দিন**
  - "If the task fails, restart every:" **1 minute**, attempt **3** times দিন।
- OK চাপলে আপনার Windows Administrator password দিন।

---

## ধাপ ৮: IIS Reverse Proxy ও Website কনফিগার করা

### ৮.১ ARR Proxy চালু করা ও Allowed Server Variables যোগ করা

Administrator PowerShell-এ নিচের কমান্ড চালিয়ে Proxy ও `HTTP_X_FORWARDED_*` server variables একসাথে এনাবল করুন:

```powershell
$appcmd = "$env:windir\System32\inetsrv\appcmd.exe"
& $appcmd set config -section:system.webServer/proxy /enabled:true /preserveHostHeader:true /commit:apphost
& $appcmd set config -section:system.webServer/rewrite/allowedServerVariables /+"[name='HTTP_X_FORWARDED_PROTO']" /commit:apphost
& $appcmd set config -section:system.webServer/rewrite/allowedServerVariables /+"[name='HTTP_X_FORWARDED_HOST']" /commit:apphost
```

_(বিকল্প: IIS Manager → Server Name → Application Request Routing Cache → Server Proxy Settings → Enable Proxy → Apply)_

### ৮.২ IIS-এ নতুন Website তৈরি

1. `inetmgr` খুলে **Sites → Add Website** দিন:
   - **Site name:** `VDS-TDS`
   - **Physical path:** `C:\Hosting\Proxy\vds-tds`
   - **Type:** `http` | **IP:** `All Unassigned` | **Port:** `80`
   - **Host name:** `example.com` _(আপনার আসল domain)_
2. সাইট তৈরি হলে ডানদিকে **Bindings → Add**:
   - Type: `http`, Port: `80`, Host name: `www.example.com`
3. **Application Pools → `VDS-TDS`:**
   - **Basic Settings:** `.NET CLR version` = **No Managed Code**
   - **Advanced Settings:** `Start Mode` = **AlwaysRunning**, `Idle Time-out (minutes)` = **0**

### ৮.৩ Reverse Proxy `web.config` তৈরি

নিচের PowerShell কমান্ডটি চালিয়ে `C:\Hosting\Proxy\vds-tds\web.config` তৈরি করুন (SSL নেওয়ার আগে HTTP দিয়ে কাজ করবে; SSL নেওয়ার পর ধাপ ৯.৪-এ HTTPS redirect যোগ করবেন):

```powershell
@'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <security>
      <requestFiltering>
        <!-- ফাইল আপলোডের জন্য 25 MB পর্যন্ত অনুমোদন -->
        <requestLimits maxAllowedContentLength="26214400" />
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="ACME Challenge" stopProcessing="true">
          <match url="^\.well-known/acme-challenge/.*" />
          <action type="None" />
        </rule>
        <rule name="NextJS HTTPS Proxy" stopProcessing="true">
          <match url="(.*)" />
          <conditions>
            <add input="{HTTPS}" pattern="^ON$" />
          </conditions>
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="https" />
            <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
          </serverVariables>
          <action type="Rewrite" url="http://127.0.0.1:3000/{R:1}" appendQueryString="true" />
        </rule>
        <rule name="NextJS HTTP Proxy" stopProcessing="true">
          <match url="(.*)" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="http" />
            <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
          </serverVariables>
          <action type="Rewrite" url="http://127.0.0.1:3000/{R:1}" appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
    <httpErrors existingResponse="PassThrough" />
  </system.webServer>
</configuration>
'@ | Set-Content C:\Hosting\Proxy\vds-tds\web.config -Encoding UTF8
```

টেস্ট করুন (আপনার আসল domain দিন):

```powershell
curl.exe -I -H "Host: example.com" http://127.0.0.1
```

---

## ধাপ ৯: Firewall, Domain DNS এবং Free SSL (HTTPS)

### ৯.১ Windows Firewall ও Cloud Firewall

```powershell
New-NetFirewallRule -DisplayName "Web Server HTTP" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow
New-NetFirewallRule -DisplayName "Web Server HTTPS" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow
```

- আপনার VPS provider-এর **Cloud Control Panel / Firewall**-এও **Port 80 ও 443** Allow করুন।
- **Port 3000** ও **27017** কখনোই বাইরে থেকে open করবেন না।

### ৯.২ Domain DNS সেটআপ

আপনার Domain Registrar বা Cloudflare-এ নিচের রেকর্ড দিন:

| Type    | Name  | Value                  | Proxy / TTL                      |
| ------- | ----- | ---------------------- | -------------------------------- |
| `A`     | `@`   | `YOUR_VPS_PUBLIC_IPV4` | DNS Only (SSL নেওয়ার আগে) / Auto |
| `CNAME` | `www` | `example.com`          | DNS Only / Auto                  |

DNS আপডেট হয়েছে কি না VPS বা নিজের পিসি থেকে চেক করুন:

```powershell
nslookup example.com 1.1.1.1
```

### ৯.৩ Win-ACME দিয়ে Free SSL ইনস্টল

[win-acme.com](https://www.win-acme.com/) থেকে ZIP ডাউনলোড করে `C:\Hosting\Tools\win-acme` ফোল্ডারে extract করুন। তারপর:

```powershell
cd C:\Hosting\Tools\win-acme
.\wacs.exe
```

মেনু থেকে ধাপে ধাপে সিলেক্ট করুন:

1. **`N`** → Create certificate (default settings)
2. **`1`** → Single binding of an IIS site → **`VDS-TDS`** সিলেক্ট করুন → **`A`** (all bindings: `example.com` এবং `www.example.com`)
3. ইমেইল দিন এবং Terms agree করুন।
4. শেষে Win-ACME অটোমেটিক HTTPS (443) binding যোগ করবে এবং ৯০ দিন পরপর Auto-Renew করার Scheduled Task তৈরি করে দেবে।

### ৯.৪ Force HTTPS ও Canonical Domain Redirect চালু করা

SSL সফলভাবে ইনস্টল হওয়ার পর `C:\Hosting\Proxy\vds-tds\web.config` আপডেট করুন যাতে:

1. সব `http://` ট্র্যাফিক `https://`-এ যায়, এবং
2. কেউ `www.example.com` লিখলেও `https://example.com`-এ চলে যায় (তাহলে `APP_URL="https://example.com"`-এর সাথে মিলে যাবে এবং কোনো `Invalid request origin` এরর আসবে না)।

নিচের PowerShell-এ `example\.com` ও `example.com`-এ আপনার domain বসিয়ে রান করুন:

```powershell
@'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <security>
      <requestFiltering>
        <requestLimits maxAllowedContentLength="26214400" />
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="ACME Challenge" stopProcessing="true">
          <match url="^\.well-known/acme-challenge/.*" />
          <action type="None" />
        </rule>
        <rule name="Force HTTPS and Canonical Host" stopProcessing="true">
          <match url="(.*)" />
          <conditions logicalGrouping="MatchAny">
            <add input="{HTTPS}" pattern="^OFF$" />
            <add input="{HTTP_HOST}" pattern="^www\.example\.com$" ignoreCase="true" />
          </conditions>
          <action type="Redirect" url="https://example.com/{R:1}" appendQueryString="true" redirectType="Permanent" />
        </rule>
        <rule name="NextJS HTTPS Proxy" stopProcessing="true">
          <match url="(.*)" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="https" />
            <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
          </serverVariables>
          <action type="Rewrite" url="http://127.0.0.1:3000/{R:1}" appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
    <httpErrors existingResponse="PassThrough" />
  </system.webServer>
</configuration>
'@ | Set-Content C:\Hosting\Proxy\vds-tds\web.config -Encoding UTF8
```

_(যদি Cloudflare ব্যবহার করেন তবে SSL/TLS মোড **Full (strict)** দেবেন, কখনোই Flexible দেবেন না।)_

---

## ধাপ ১০: ডেইলি অটোমেটিক ব্যাকআপ (MongoDB + Uploads)

Database ও Upload করা ফাইল প্রতিদিন রাত ৩:০০ টায় ব্যাকআপ রাখতে:

1. Password ফাইল তৈরি করুন (`C:\Hosting\Scripts\mongo-backup.yml`):

```powershell
@'
uri: "mongodb://vdstds_user:YOUR_DB_PASSWORD@127.0.0.1:27017/vds_tds_db?authSource=vds_tds_db"
'@ | Set-Content C:\Hosting\Scripts\mongo-backup.yml -Encoding UTF8
```

2. ব্যাকআপ স্ক্রিপ্ট তৈরি করুন (`C:\Hosting\Scripts\daily-backup.ps1`) _(আপনার `mongodump.exe` path প্রয়োজনে ঠিক করুন)_:

```powershell
@'
$timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$backupPath = 'C:\Hosting\Backups'
$mongodump = 'C:\Program Files\MongoDB\Tools\100\bin\mongodump.exe'
if (-not (Test-Path $mongodump)) { $mongodump = 'mongodump' }

$dbArchive = "$backupPath\vds_tds_db_$timestamp.gz"
& $mongodump --config="C:\Hosting\Scripts\mongo-backup.yml" --db=vds_tds_db --archive="$dbArchive" --gzip
if ($LASTEXITCODE -ne 0) { throw 'MongoDB backup failed.' }

$uploadsArchive = "$backupPath\uploads_$timestamp.zip"
if (Get-ChildItem 'C:\Hosting\Data\uploads' -Force -ErrorAction SilentlyContinue | Select-Object -First 1) {
  Compress-Archive -Path 'C:\Hosting\Data\uploads\*' -DestinationPath $uploadsArchive -Force
}

# ১৪ দিনের পুরোনো ব্যাকআপ মুছে ফেলবে
Get-ChildItem $backupPath -File | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } | Remove-Item -Force
'@ | Set-Content C:\Hosting\Scripts\daily-backup.ps1 -Encoding UTF8
```

3. `taskschd.msc` → Create Task → Name: `Daily VDS TDS Backup` → Trigger: **Daily at 3:00 AM** → Action: `powershell.exe` with arguments `-NoProfile -ExecutionPolicy Bypass -File C:\Hosting\Scripts\daily-backup.ps1` → **Run whether user is logged on or not**।

---

## ধাপ ১১: ভবিষ্যতে কোড আপডেট করার সহজ স্ক্রিপ্ট

একবার একটি Update Script বানিয়ে রাখলে পরবর্তীতে নতুন আপডেট লাইভ করতে শুধু একটি কমান্ড চালালেই হবে:

```powershell
@'
Set-Location C:\Hosting\Apps\vds-tds
git pull --ff-only
if ($LASTEXITCODE -ne 0) { throw "git pull failed" }

npm ci
if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }

npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }

pm2 restart vds-tds --update-env
pm2 save
pm2 status
'@ | Set-Content C:\Hosting\Scripts\deploy-update.ps1 -Encoding UTF8
```

ভবিষ্যতে আপডেট করতে শুধু চালাবেন:

```powershell
powershell -ExecutionPolicy Bypass -File C:\Hosting\Scripts\deploy-update.ps1
```

---

## ধাপ ১২: ফাইনাল চেকলিস্ট ও দরকারি কমান্ড

### ফাইনাল টেস্ট (সবগুলো নিজের ব্রাউজার ও ফোনে চেক করুন)

- [ ] `https://example.com` এবং `http://www.example.com` → দুটোই সরাসরি `https://example.com`-এ খুলছে
- [ ] Super Admin ইমেইল ও পাসওয়ার্ড দিয়ে **Login** হচ্ছে
- [ ] একটি **File Upload** করে দেখা হয়েছে এবং ফাইল `C:\Hosting\Data\uploads`-এ সেভ হচ্ছে
- [ ] **PDF Download / Print** ঠিকমতো জেনারেট হচ্ছে (যদি না হয়, `pm2 logs vds-tds` দেখে `CHROME_EXECUTABLE_PATH` ও `APP_URL` যাচাই করুন)
- [ ] VPS একবার **Restart** করে RDP লগইন করার আগেই অন্য ডিভাইস থেকে সাইট লাইভ দেখা যাচ্ছে (`PM2 Auto Startup` কাজ করছে)

### প্রতিদিন কাজে লাগবে এমন কমান্ড

| কাজ                       | Command                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| অ্যাপ স্ট্যাটাস দেখা         | `pm2 status`                                                                                |
| অ্যাপের লাইভ লগ দেখা       | `pm2 logs vds-tds --lines 100`                                                              |
| অ্যাপ রিস্টার্ট করা          | `pm2 restart vds-tds --update-env`                                                          |
| MongoDB স্ট্যাটাস / রিস্টার্ট | `Get-Service MongoDB` / `Restart-Service MongoDB`                                           |
| পোর্টগুলো শুনছে কি না চেক    | `Get-NetTCPConnection -State Listen \| Where-Object { $_.LocalPort -in 80,443,3000,27017 }` |
| দ্রুত আপডেট ডিপ্লয়           | `powershell -ExecutionPolicy Bypass -File C:\Hosting\Scripts\deploy-update.ps1`             |

### কোনো এরর এলে কোথায় দেখবেন

| সমস্যা                          | সমাধান / চেক                                                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **502.3 Bad Gateway**          | `pm2 status` দিয়ে দেখুন `vds-tds` online আছে কি না; পোর্ট 3000 চেক করুন                                                                                      |
| **500.19 / 500.50**            | URL Rewrite / ARR ইনস্টল আছে কি না এবং ধাপ ৮.১ এর `allowedServerVariables` কমান্ড চলেছে কি না দেখুন                                                          |
| **403 Invalid request origin** | `.env.production.local`-এর `APP_URL` আর ব্রাউজারের URL (যেমন `https://example.com`) হুবহু এক হতে হবে; `www` redirect ঠিক আছে কি না দেখুন                      |
| **Login কাজ করছে না**          | HTTPS চালু আছে কি না দেখুন (`NODE_ENV=production`-এ `http://` তে login cookie সেভ হয় না)                                                                    |
| **PDF Export এরর (500 / 503)** | ১) `APP_URL` অবশ্যই `https://` হতে হবে, ২) `CHROME_EXECUTABLE_PATH` সঠিক কি না দেখুন, ৩) VPS ভেতর থেকে `curl.exe -I https://example.com` কাজ করে কি না দেখুন |
