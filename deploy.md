আপনার Windows VPS-এ **Next.js + MongoDB প্রজেক্ট IIS এবং PM2 ব্যবহার করে Production Server হিসেবে হোস্ট করার সম্পূর্ণ গাইডলাইন** নিচে দিলাম।

আপনার Windows Server 2022 Standard এবং 8 GB RAM-এর VPS অনুযায়ী এই সেটআপটি সাজাচ্ছি।

এমনভাবে সেটআপ করা হবে, যাতে—

- Domain দিয়ে যেকোনো জায়গা থেকে ওয়েবসাইট ব্যবহার করা যায়।
- IIS মূল Web Server হিসেবে কাজ করে।
- PM2 দিয়ে Next.js অ্যাপ ২৪ ঘণ্টা চালু থাকে।
- RDP Disconnect করলেও ওয়েবসাইট বন্ধ না হয়।
- VPS Restart হলেও ওয়েবসাইট স্বয়ংক্রিয়ভাবে চালু হয়।
- MongoDB একই VPS-এ নিরাপদে চলে।
- HTTPS/SSL Certificate থাকে।
- ওয়েবসাইট Crash করলে PM2 স্বয়ংক্রিয়ভাবে Restart করে।

## **সম্পূর্ণ Server Architecture**

এখানে Next.js এবং MongoDB সরাসরি ইন্টারনেটে উন্মুক্ত থাকবে না। IIS Reverse Proxy-এর মাধ্যমে ওয়েবসাইট পরিচালিত হবে।

## **STEP 1 — প্রয়োজনীয় Software Download**

VPS-এর ভেতরে Browser দিয়ে নিচের সফটওয়্যারগুলো ডাউনলোড করবেন।

| Software                 | কাজ                  | Download                                                                                               |
| ------------------------ | -------------------- | ------------------------------------------------------------------------------------------------------ |
| Node.js LTS              | Next.js চালানো       | [Download](https://nodejs.org/en/download?utm_source=chatgpt.com)                                      |
| MongoDB Community Server | Database             | [Download](https://www.mongodb.com/try/download/community?utm_source=chatgpt.com)                      |
| MongoDB Shell            | Database পরিচালনা    | [Download](https://www.mongodb.com/try/download/shell?utm_source=chatgpt.com)                          |
| MongoDB Compass          | Database GUI         | [Download](https://www.mongodb.com/try/download/compass?utm_source=chatgpt.com)                        |
| Git                      | Project আপডেট        | [Download](https://git-scm.com/download/win?utm_source=chatgpt.com)                                    |
| IIS URL Rewrite          | URL Routing          | [Download](https://www.iis.net/downloads/microsoft/url-rewrite?utm_source=chatgpt.com)                 |
| IIS ARR 3.0              | Reverse Proxy        | [Download](https://www.iis.net/downloads/microsoft/application-request-routing?utm_source=chatgpt.com) |
| Win-ACME                 | Free SSL Certificate | [Download](https://www.win-acme.com/?utm_source=chatgpt.com)                                           |
| MongoDB Database Tools   | Backup ও Restore     | [Download](https://www.mongodb.com/try/download/database-tools?utm_source=chatgpt.com)                 |

Node.js-এর ক্ষেত্রে আপনার প্রজেক্টের সঙ্গে সামঞ্জস্যপূর্ণ LTS Version ইনস্টল করবেন।

## **STEP 2 — IIS Web Server Install**

VPS-এ PowerShell **Run as Administrator** করে ওপেন করবেন।

```
Install-WindowsFeature -Name Web-Server -IncludeManagementTools
```

অতিরিক্ত প্রয়োজনীয় Features:

```
Install-WindowsFeature Web-WebSockets,Web-Http-Logging,Web-Request-Monitor,Web-Filtering,Web-Stat-Compression,Web-Dyn-Compression
```

IIS সার্ভিস চালু করুন।

```
Start-Service W3SVC
Set-Service W3SVC -StartupType Automatic
```

এখন Browser-এ প্রবেশ করুন।

```
http://localhost
```

[LayerStack Tutorials - LayerStack - Installing IIS web server on Windows Cloud Servers](https://images.openai.com/static-rsc-4/CeFzCYLZRooxdeIhshFFnisFxfOPldVa8g3JMcOK9RS47qgfZe4Z6PDC8KzTnWcrVPm4T94yylLJ8zZ59Gm3uOQd_P967KfqRSpNLnwOIqu2nquZCn2dTvUXxy-UgZUurWfrhsalg3Bp2qQ7OZRQDYRBZ0q_XumT-jqVZ0n1nMU?purpose=inline)

এই ধরনের পেজ আসলে IIS সঠিকভাবে ইনস্টল হয়েছে।

IIS Manager ওপেন করার কমান্ড:

```
inetmgr
```

## **STEP 3 — Node.js এবং Git Install**

ডাউনলোড করা Node.js এবং Git ইনস্টল করুন। ইনস্টল করার পরে নতুন PowerShell খুলে চেক করুন।

```
node -v
npm -v
git --version
```

তিনটির Version দেখালে সঠিকভাবে ইনস্টল হয়েছে।

## **STEP 4 — Server Folder Structure তৈরি**

PowerShell-এ চালান:

```
New-Item -ItemType Directory -Force `
C:\Hosting\Apps, `
C:\Hosting\Proxy, `
C:\Hosting\Logs, `
C:\Hosting\Backups, `
C:\Hosting\Scripts, `
C:\Hosting\Tools
```

আপনার Server Folder Structure হবে:

&#x20;**C:\Hosting**

&#x20;Apps

&#x20;myapp

&#x20;package.json

&#x20;ecosystem.config.cjs

&#x20;.env.production.local

&#x20;.next

&#x20;node_modules

&#x20;Proxy

&#x20;myapp

&#x20;web.config

&#x20;Logs

&#x20;Backups

&#x20;Scripts

&#x20;Tools

IIS-এর Physical Path এবং Next.js-এর Source Code আলাদা রাখবেন। এতে `.env`, Database Credentials এবং Source Code সরাসরি IIS থেকে প্রকাশিত হওয়ার ঝুঁকি কমবে।

## **STEP 5 — MongoDB Install এবং Configure**

MongoDB Community Server-এর MSI Installer চালু করুন।

[Install MongoDB (Server, Shell, Compass) on Windows](https://images.openai.com/static-rsc-4/JQQUl21BijtE6Bj0DMQ2xUd0hGUMgZz2WwvjZo-evxKUSn-uHBw12N8jN2-g1zAgNpFUwPBZa-2Yc7SQvaJyiQ6zsefqZ-PNcQwd5xKm3JH5MWtQvva6Bpy5wC2kLrmuETyzTBEigi2rD1JHeo57bBw4ZP2QS59KL1qOxA7PpYk?purpose=inline)

[Install and Setup MongoDB on Windows or Mac](https://images.openai.com/static-rsc-4/IgGRgWauJyx1fgAcSqoPZA1Y2L9dGDsfbm5EZB31pj2jwFTGWcDRjrANoFT1_IHZEKQnTbivOT2awycazpmeFV77QvzG2Hz6avw3rSic-unmj9B53_9jMAL1foue40fI-siOqTmmlMsrmOw6uLii6MjDKvHi3A8g8HGAZ_BHm5M?purpose=inline)

[Install MongoDB on Windows: Step-by-Step Guide to MongoDB](https://images.openai.com/static-rsc-4/ygDAf6Lf0ojaouX1C-wtBWsuzvds7rlT_N3VNyJ9ko4MoOYyFOof8NmIMkkBoW-KftK6opNK4ifHx2nDvcWk30DAhTKgZwm-TgrePJLSgP78ISFeQoeD_I82OA8_XPXgJraAe7mS9h_eKJLBNc4aEK0FClq_DOX4ocXMdHhYR4U?purpose=inline)

6

Installation-এর সময় নির্বাচন করবেন:

- Setup Type: Complete
- Install MongoD as a Service: Checked
- Run service as Network Service user
- Service Name: MongoDB

Install সম্পন্ন হলে PowerShell-এ চালান:

```
Get-Service MongoDB
```

```
Set-Service MongoDB -StartupType Automatic
Start-Service MongoDB
```

MongoDB Windows Service হিসেবে চললে আলাদাভাবে PM2 দিয়ে MongoDB চালাতে হবে না।&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.mongodb.com\&sz=32)

MongoDB Docs+1



### **৫.১ — Database Admin তৈরি**

MongoDB Shell ইনস্টল করার পরে:

```
mongosh
```

নিচের কমান্ডগুলো দিন। এটি নতুন MongoDB installation ধরে করা হচ্ছে।

```
use admin

db.createUser({
  user: "serveradmin",
  pwd: passwordPrompt(),
  roles: [
    { role: "root", db: "admin" }
  ]
})
```

একটি শক্তিশালী Password সেট করুন।

### **৫.২ — Application Database এবং User তৈরি**

একই MongoDB Shell-এ:

```
use myappdb

db.createUser({
  user: "myappuser",
  pwd: passwordPrompt(),
  roles: [
    { role: "readWrite", db: "myappdb" }
  ]
})
```

এরপর:

```
exit
```

### **৫.৩ — MongoDB Authentication চালু করুন**

MongoDB-এর Installation Folder-এ যান।

```
C:\Program Files\MongoDB\Server\<version>\bin\
```

সেখানে `mongod.cfg` ফাইলটি Administrator হিসেবে Notepad দিয়ে ওপেন করুন।

আগের Configuration অক্ষত রেখে `net` এবং `security` অংশ নিশ্চিত করুন।

```
net:
  port: 27017
  bindIp: 127.0.0.1

security:
  authorization: enabled
```

একই Configuration Key যেন দুইবার না থাকে।

তারপর MongoDB Restart করুন।

```
Restart-Service MongoDB
```

Authentication Test:

```
mongosh --host 127.0.0.1 --username myappuser --authenticationDatabase myappdb myappdb
```

Password চাইলে Application User-এর Password দিন।

Database Authentication সফল হলে পরবর্তী ধাপে যাবেন।

## **STEP 6 — Next.js Project VPS-এ Upload**

আপনার Local PC থেকে Project ZIP করে VPS-এ Transfer করতে পারেন। অথবা GitHub Private Repository থেকে Clone করতে পারেন।

GitHub ব্যবহার করলে:

```
cd C:\Hosting\Apps
```

```
git clone https://github.com/USERNAME/REPOSITORY.git myapp
```

ZIP ব্যবহার করলে Extract করে রাখবেন:

```
C:\Hosting\Apps\myapp
```

Local PC থেকে `node_modules` এবং `.next` কপি করার প্রয়োজন নেই। VPS-এ নতুন করে তৈরি করবেন।

## **STEP 7 — Environment Variables Setup**

Project Folder-এ যান।

```
cd C:\Hosting\Apps\myapp
```

Environment File তৈরি করুন।

```
notepad .env.production.local
```

এর মধ্যে আপনার Project অনুযায়ী Environment Variables দিন।

```
NODE_ENV=production

MONGODB_URI=mongodb://myappuser:YOUR_PASSWORD@127.0.0.1:27017/myappdb?authSource=myappdb

NEXT_PUBLIC_APP_URL=https://example.com

AUTH_URL=https://example.com

AUTH_SECRET=YOUR_RANDOM_SECRET
```

এখানে `example.com`-এর জায়গায় আপনার আসল Domain বসাবেন।

Random Secret তৈরি করতে:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**গুরুত্বপূর্ণ:** MongoDB Password-এ `@`, `#`, `/`, `:` ইত্যাদি Special Character থাকলে Connection URI-তে সেটি URL Encode করতে হবে। আপনার প্রজেক্ট যে Environment Variable ব্যবহার করে, সেই নামই রাখতে হবে।

## **STEP 8 — Next.js Production Build**

Project Folder-এ থেকেই চালান:

```
npm ci
```

যদি `package-lock.json` না থাকে, তাহলে:

```
npm install
```

এরপর Production Build করুন।

```
npm run build
```

Build সফল হলে Test করুন।

```
npm run start -- --hostname 127.0.0.1 --port 3000
```

VPS Browser-এ ওপেন করুন:

```
http://127.0.0.1:3000
```

ওয়েবসাইট সঠিকভাবে চালু হলে PowerShell-এ `Ctrl+C` দিয়ে Test Server বন্ধ করুন।

Production-এ `npm run dev` ব্যবহার করবেন না। Next.js-এর Production Build এবং Reverse Proxy ব্যবহার করাই উপযুক্ত।&#x20;

[image](https://www.google.com/s2/favicons?domain=https://nextjs.org\&sz=32)

Next.js+2



## **STEP 9 — PM2 Install এবং Configure**

PM2 Globally Install করুন।

```
npm install -g pm2
```

চেক করুন:

```
pm2 -v
```

Project Folder-এ Configuration File তৈরি করুন।

```
cd C:\Hosting\Apps\myapp

notepad ecosystem.config.cjs
```

নিচের সম্পূর্ণ Code দিন:

```
module.exports = {
  apps: [
    {
      name: "myapp",
      cwd: "C:/Hosting/Apps/myapp",

      script: "node_modules/next/dist/bin/next",
      interpreter: "C:/Program Files/nodejs/node.exe",

      args: "start --hostname 127.0.0.1 --port 3000",

      instances: 1,
      exec_mode: "fork",

      autorestart: true,
      watch: false,

      max_memory_restart: "1500M",
      restart_delay: 5000,

      time: true,

      out_file: "C:/Hosting/Logs/myapp-out.log",
      error_file: "C:/Hosting/Logs/myapp-error.log",

      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
```

এবার PM2 দিয়ে Project চালু করুন।

```
pm2 start ecosystem.config.cjs
```

```
pm2 save
```

```
pm2 status
```

প্রত্যাশিত PM2 Status

### **PM2 Process Manager**

Application

**myapp**

Mode

fork

Status

online

Instances

1

Port

3000

Auto Restart

Enabled

এখন PowerShell Window বন্ধ করলেও সাধারণত PM2 Background-এ Application চালু রাখবে।

আপনার 8 GB RAM-এর VPS-এর জন্য শুরুতে একটি Instance এবং 1500 MB Memory Restart Threshold রাখছি। প্রয়োজনে পরে Traffic অনুযায়ী পরিবর্তন করবেন।

## **STEP 10 — VPS Restart হলেও PM2 চালু রাখুন**

**এই ধাপটি অত্যন্ত গুরুত্বপূর্ণ।**

Linux-এর মতো Windows-এ সরাসরি `pm2 startup` নির্ভরযোগ্য Native Startup ব্যবস্থা নয়। তাই Windows Task Scheduler ব্যবহার করব।&#x20;

[image](https://www.google.com/s2/favicons?domain=https://pm2.keymetrics.io\&sz=32)

Startup Script+1



### **১০.১ — Startup Script তৈরি**

PowerShell-এ চালান:

```
$pm2 = (Get-Command pm2.cmd).Source

$pm2home = if ($env:PM2_HOME) {
    $env:PM2_HOME
} else {
    Join-Path $env:USERPROFILE ".pm2"
}

@"
@echo off
set "PATH=C:\Program Files\nodejs;%PATH%"
set "PM2_HOME=$pm2home"
timeout /t 30 /nobreak >nul
call "$pm2" resurrect
"@ | Set-Content C:\Hosting\Scripts\pm2-startup.cmd -Encoding ASCII
```

তারপর:

```
pm2 save
```

### **১০.২ — Task Scheduler Configure**

Run-এ লিখুন:

```
taskschd.msc
```

[Run Windows command line in Task Scheduler without opening a cmd window - Super User](https://images.openai.com/static-rsc-4/O-foM1P7oqdYpxN3suvnfvOnL6ElBoihp1qBr-O86DmWjwYDRLsqvYgfd0_wM1FCn0oadaZd1ERjwP9p4zi3rcaDzAekVjAW2_xqdzRjIJccZwOsI4pIixFiDnrDuZ-EnIyTraKo6X02Owi0wUBB0mKpIG7wdGFZgsgY3bLgNr8?purpose=inline)

[Allow us to choose which GPU to use for Hardware Acceleration – Discord](https://images.openai.com/static-rsc-4/S0Aq0I962xM0VolCVBoFLGcreSanTBiS8_wWnl4yM5oW21qAymMHfyrxFSsv2hw6s2pxGSQAacX0U71ijod8EgRnkBU9xcge3GnWrKHAMHQNuWcLpvuSepI550D-oTLn4wU-8DN9kh427cZDMzlZ2UtfsjGlu5s7DdA3cFfoDn0?purpose=inline)

[How to Automate Server Scripts on Windows Servers | ServerMania](https://images.openai.com/static-rsc-4/ZVQ3GGyMKjn4STsJdyj5OJq_wwCeIerORRIN8mJG369CkF04JSD-gTadxOV-T7lrv887-QtB2e82akXxQievR61dyE4CJ7qXpL8kthGGfDIsJRTjkmIHUz5vUCXmrR-hiTQve9lyph53EmClzf6qZVu09gTwJBiBFH2ft4dlbho?purpose=inline)

Task Scheduler-এর ডান পাশে **Create Task** নির্বাচন করবেন।

| Settings                             | Value                                   |
| ------------------------------------ | --------------------------------------- |
| Name                                 | PM2 Auto Startup                        |
| User Account                         | যে Windows User দিয়ে PM2 চালিয়েছেন      |
| Run whether user is logged on or not | Enabled                                 |
| Run with highest privileges          | Enabled                                 |
| Trigger                              | At startup                              |
| Action                               | Start a program                         |
| Program                              | `C:\Windows\System32\cmd.exe`           |
| Arguments                            | `/c C:\Hosting\Scripts\pm2-startup.cmd` |
| Start in                             | `C:\Hosting\Scripts`                    |

Conditions Tab-এ Power সংক্রান্ত অপ্রয়োজনীয় Restrictions বন্ধ করুন।

Settings Tab-এ **If the task fails, restart every 1 minute** নির্বাচন করতে পারেন।

Save করার সময় Windows User Password চাইলে দিন।

এখন Task Scheduler থেকে Task-টি Run করে Test করুন। পরবর্তী সময়ে VPS Restart করে RDP Login করার আগেই ওয়েবসাইট চালু হচ্ছে কি না যাচাই করবেন।

### **১০.৩ — PM2 Log Rotation**

Log File যেন অতিরিক্ত Storage ব্যবহার না করে:

```
pm2 install pm2-logrotate
```

```
pm2 set pm2-logrotate:max_size 20M
pm2 set pm2-logrotate:retain 10
pm2 set pm2-logrotate:compress true
pm2 save
```

## **STEP 11 — IIS URL Rewrite এবং ARR Install**

আগে Download করা দুটি Software এই ক্রমে Install করবেন।

1. IIS URL Rewrite Module
2. Application Request Routing 3.0

ইনস্টল করার পরে IIS Manager বন্ধ করে পুনরায় ওপেন করুন।

```
inetmgr
```

Server Name-এ Click করলে নিচের Options দেখতে পাবেন।

[Manually install ARR and URL Rewrite modules](https://images.openai.com/static-rsc-4/rFLQrR-fUHE38tYcHce579rjXdHMNq5EC15Mcali4lgov2VPI73jyjx0sD8vv9K3KptL-OY_MSK8T8z9Vlmwwfi6Tc0Y5aEFPT2T3cg2bBUNeU-Afkhns97hzxcAAPi-T9Dh7BujiVEPaaWk20Zp8JjZe9RnftTO8q2r8oCH8w4?purpose=inline)

[How to Deploy Cross-Platform CData Sync to IIS](https://images.openai.com/static-rsc-4/NeU9oefsfOXSnCMzKoQUXrrpRekvA1PYVlhfeJeiExag9DkV9tf05GoWtFWHMrRvmXD5WrGxKVTz5psNsnTyixktmKdSEZ2rpwpSGgoXN-LFgzFgRSyE9cWflwyBRQrGJzw5x86hUFjdSXqhJh5jMr3oaQyV5WhK9tFteC7mX-g?purpose=inline)

[Enable Proxy for the Application Request Routing (ARR) Cache in IIS](https://images.openai.com/static-rsc-4/xnCZf8byybidyZSe6t9NqNtiSp15kInTrPArKA-HTexJY6qFzSiNln4Y6Lp5gt1noD7cs7PgvU7EnD80Z_KGab_aPtzX6C0fwiriIekHvXuXa1RUHpjddvuv2-cO1kQKQKaZr2De42iqo1Ax-KmZEadsx9wNzBwb3t5P64aZpC4?purpose=inline)

5

### **ARR Reverse Proxy Enable**

IIS Manager-এ:

```
Server Name
   → Application Request Routing Cache
      → Server Proxy Settings
         → Enable Proxy
            → Apply
```

তারপর Administrator PowerShell-এ চালান:

```
& "$env:windir\System32\inetsrv\appcmd.exe" set config -section:system.webServer/proxy /enabled:true /preserveHostHeader:true /commit:apphost
```

এতে IIS থেকে Next.js Backend-এ Request Forward করা যাবে এবং Original Host Header বজায় থাকবে। Microsoft-এর IIS Reverse Proxy ব্যবস্থায় ARR এবং URL Rewrite একসঙ্গে ব্যবহৃত হয়।&#x20;

[image](https://www.google.com/s2/favicons?domain=https://learn.microsoft.com\&sz=32)

Microsoft Learn+1



## **STEP 12 — IIS Website তৈরি**

প্রথমে IIS Website Folder তৈরি করুন।

```
New-Item -ItemType Directory -Force C:\Hosting\Proxy\myapp
```

IIS Manager-এ যান।

```
Server Name
   → Sites
      → Right Click
         → Add Website
```

[How to Create a Website in IIS on Windows (Step-by-Step Guide) | waytoinfotech.com](https://images.openai.com/static-rsc-4/wSwyfA-FDOL0-4kx0fVv0w1vR2FvFYa9hCZe8lHem-zRb3O363FI_zyCzLa6U4wUiTL-Gxvh2qQij0Am3GCkd489GqQmS9Pk-CPo_29s8cWzJXqdOSY5iqUm4dsMymwMQL2VfCODgjHrk5Lp3HM3hLY-pHGjwCBk5bKcyCFRZ44?purpose=inline)

নিচের তথ্য দিন।

| Field                     | Value                    |
| ------------------------- | ------------------------ |
| Site Name                 | MyApp                    |
| Physical Path             | `C:\Hosting\Proxy\myapp` |
| Type                      | http                     |
| IP Address                | All Unassigned           |
| Port                      | 80                       |
| Host Name                 | example.com              |
| Start Website Immediately | Checked                  |

OK করুন।

### **Application Pool Configure**

IIS Manager থেকে:

```
Application Pools
   → MyApp
      → Basic Settings
```

| Setting               | Value           |
| --------------------- | --------------- |
| .NET CLR Version      | No Managed Code |
| Managed Pipeline Mode | Integrated      |

এরপর Advanced Settings থেকে:

| Setting       | Value         |
| ------------- | ------------- |
| Start Mode    | AlwaysRunning |
| Idle Time-out | 0             |

Next.js Node.js-এ চলবে, তাই IIS-এর .NET Runtime প্রয়োজন নেই।

### **WWW Binding তৈরি**

```
Sites → MyApp → Bindings → Add
```

| Setting   | Value            |
| --------- | ---------------- |
| Type      | http             |
| Port      | 80               |
| Host Name | www\.example.com |

এখন Root Domain এবং WWW Domain দুটোই IIS গ্রহণ করতে পারবে।

## **STEP 13 — IIS Reverse Proxy web.config তৈরি**

এই ধাপে IIS এবং PM2-তে চলমান Next.js সংযুক্ত হবে।

প্রথমে IIS Manager-এর Server Level URL Rewrite থেকে **View Server Variables**-এ গিয়ে নিচের Variables Add করুন।

```
HTTP_X_FORWARDED_PROTO
HTTP_X_FORWARDED_HOST
```

তারপর PowerShell-এ:

```
notepad C:\Hosting\Proxy\myapp\web.config
```

নিচের সম্পূর্ণ Code Paste করে Save করুন।

```
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>

    <rewrite>
      <rules>

        <rule name="NextJS HTTPS Proxy"
              stopProcessing="true">

          <match url="(.*)" />

          <conditions>
            <add input="{HTTPS}" pattern="^ON$" />
          </conditions>

          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO"
                 value="https" />

            <set name="HTTP_X_FORWARDED_HOST"
                 value="{HTTP_HOST}" />
          </serverVariables>

          <action type="Rewrite"
                  url="http://127.0.0.1:3000/{R:1}"
                  appendQueryString="true" />

        </rule>

        <rule name="NextJS HTTP Proxy"
              stopProcessing="true">

          <match url="(.*)" />

          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO"
                 value="http" />

            <set name="HTTP_X_FORWARDED_HOST"
                 value="{HTTP_HOST}" />
          </serverVariables>

          <action type="Rewrite"
                  url="http://127.0.0.1:3000/{R:1}"
                  appendQueryString="true" />

        </rule>

      </rules>
    </rewrite>

    <httpErrors existingResponse="PassThrough" />

  </system.webServer>
</configuration>
```

এরপর IIS Restart করুন।

```
iisreset
```

Local Reverse Proxy Test:

```
curl.exe -I -H "Host: example.com" http://127.0.0.1
```

সঠিক HTTP Response আসলে IIS থেকে Next.js Connection কাজ করছে।

## **STEP 14 — Windows Firewall Configure**

Administrator PowerShell-এ:

```
New-NetFirewallRule `
-DisplayName "Web Server HTTP" `
-Direction Inbound `
-Protocol TCP `
-LocalPort 80 `
-Action Allow
```

```
New-NetFirewallRule `
-DisplayName "Web Server HTTPS" `
-Direction Inbound `
-Protocol TCP `
-LocalPort 443 `
-Action Allow
```

আপনার VPS Provider-এর Control Panel-এ আলাদা Cloud Firewall থাকলে সেখানেও 80 এবং 443 Allow করবেন।

### **Server Port Configuration**

| 80 · HTTP       | Public          |
| --------------- | --------------- |
| 443 · HTTPS     | Public          |
| 3389 · RDP      | Trusted IP only |
| 3000 · Next.js  | Local only      |
| 27017 · MongoDB | Local only      |

**3000 এবং 27017 Port ইন্টারনেটে Open করবেন না।** আগে থেকে এই Port-গুলোর Public Allow Rule থাকলে সরিয়ে দিন।

RDP-এর Firewall পরিবর্তনের আগে নিশ্চিত করবেন যেন নিজের VPS-এর Access হারিয়ে না ফেলেন।

## **STEP 15 — Domain VPS-এর সঙ্গে Connect**

আপনার Domain যেখান থেকে কিনেছেন, সেই Domain Control Panel-এর DNS Management-এ যাবেন।

Cloudflare ব্যবহার করলেও একই ধরনের Record তৈরি করতে হবে।

ধরুন আপনার VPS Public IP:

```
203.0.113.10
```

এটি শুধু উদাহরণ। আপনার আসল VPS IP ব্যবহার করবেন।

### **DNS Records**

Type

**A**

Name

**@**

IPv4 Address

203.0.113.10

TTL

Auto

Type

**CNAME**

Name

**www**

Target

example.com

TTL

Auto

Cloudflare ব্যবহার করলে SSL Setup-এর আগে Proxy Status **DNS Only** রাখুন। পুরোনো Conflict করা A বা AAAA Record থাকলে ঠিক করুন।

DNS Check করুন:

```
nslookup example.com 1.1.1.1
```

```
nslookup www.example.com 8.8.8.8
```

আপনার VPS-এর IP দেখালে Domain DNS সঠিক হয়েছে।

এরপর মোবাইলের Browser থেকে প্রবেশ করুন:

```
http://example.com
```

এই পর্যায়ে আপনার ওয়েবসাইট Public Internet থেকে Access করা যাওয়ার কথা।

## **STEP 16 — Free SSL Certificate Setup (HTTPS)**

SSL-এর জন্য Win-ACME এবং Let's Encrypt ব্যবহার করব।

Win-ACME ZIP Extract করুন:

```
C:\Hosting\Tools\win-acme
```

Administrator PowerShell-এ:

```
cd C:\Hosting\Tools\win-acme
.\wacs.exe
```

[How to Secure IIS Websites with Win-Acme - Knowledge Base - Knowledge Base](https://images.openai.com/static-rsc-4/O7WmC_kiiZdFPDK_9L1xS_3BBnnV690_oYvRv3a0y3hWj41xRFEC3TQtSs8nXccKfOl3DWLwYgjOydiMIjYnq9RySG96YMxngTvMJnUHsO4PAMo1Wbbgp576ma0_v7oBNSo4tZRS2vBCwiWJi2hFUktwalM2BXjUor6Dm5GoOik?purpose=inline)

[How to Secure IIS Websites with Win-Acme - Knowledge Base - Knowledge Base](https://images.openai.com/static-rsc-4/6BJjKs8-3AXdquUxx4kwaTdnjZpT4wQGicY_Cdb3Q61Gp3tHZxP6njJ1qtroe-zVpEZ3Ok4ko-sAC0ALLMvdEEl7l5W14AWuu1o2pm_t-CeIQQ_QNdoaeAN1Q24oX3AHYuG69xsM6HqEvJyzHL6NIJ3C9CbAYaoN2i6i2qVf590?purpose=inline)

[Creación de un certificado Let’s Encrypt en Windows con Win-Acme - Analytics Lane](https://images.openai.com/static-rsc-4/AXYew2M245aMw0CGk5SVP0dJcFINNCJ_SmT2QOrSszJUgBa49-Y1sGFsCyKgrE-1iJCYSUEjEv_uO1knRYEh8VrGC7OOUuBsuYt0rowqiCwYc5r_SLhgV8M5WwBvfmeQQUfmpE5cDiZwQrlTx_tCojiJ-19pcnmfObXqTzNihKc?purpose=inline)

6

Menu থেকে নির্বাচন করবেন:

```
N: Create certificate (default settings)
```

এরপর আপনার IIS Website `MyApp` নির্বাচন করুন। Root Domain এবং WWW Domain দুটো Certificate-এ অন্তর্ভুক্ত করুন।

প্রয়োজনে Email Address দিন এবং Terms of Service Accept করুন।

Win-ACME সফলভাবে SSL Certificate তৈরি করলে IIS-এ HTTPS Binding যোগ করবে এবং Automatic Renewal-এর জন্য Scheduled Task তৈরি করবে।&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.win-acme.com\&sz=32)

win-acme.com+2



SSL Test:

```
https://example.com
```

```
https://www.example.com
```

## **STEP 17 — HTTP থেকে HTTPS Redirect**

SSL Certificate সঠিকভাবে কাজ করছে নিশ্চিত হওয়ার পরে `web.config` পুনরায় ওপেন করুন।

```
notepad C:\Hosting\Proxy\myapp\web.config
```

`<rules>`-এর ঠিক নিচে এবং অন্যান্য Rule-এর আগে এই Rule যোগ করুন।

```
<rule name="Force HTTPS"
      stopProcessing="true">

  <match url="(.*)" />

  <conditions>
    <add input="{HTTPS}" pattern="^OFF$" />
    <add input="{URL}"
         pattern="^/\.well-known/acme-challenge/"
         negate="true" />
  </conditions>

  <action type="Redirect"
          url="https://{HTTP_HOST}/{R:1}"
          appendQueryString="true"
          redirectType="Permanent" />

</rule>
```

এখন কেউ `http://example.com` দিয়ে প্রবেশ করলে স্বয়ংক্রিয়ভাবে `https://example.com`-এ চলে যাবে।

Cloudflare ব্যবহার করলে এই পর্যায়ে চাইলে Proxy চালু করতে পারেন। SSL/TLS Encryption Mode অবশ্যই **Full (strict)** রাখবেন, Flexible নয়।

## **STEP 18 — MongoDB Automatic Backup**

MongoDB Database Tools Install করার পরে Backup Script তৈরি করুন।

```
notepad C:\Hosting\Scripts\mongodb-backup.ps1
```

```
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"

$backupPath = "C:\Hosting\Backups"

$archive = "$backupPath\myappdb_$timestamp.gz"

mongodump `
  --config="C:\Hosting\Scripts\mongo-backup.yml" `
  --archive="$archive" `
  --gzip

if ($LASTEXITCODE -ne 0) {
    throw "MongoDB backup failed."
}

Get-ChildItem $backupPath -Filter "myappdb_*.gz" |
Where-Object {
    $_.LastWriteTime -lt (Get-Date).AddDays(-14)
} |
Remove-Item -Force
```

এরপর Credentials Configuration তৈরি করুন:

```
notepad C:\Hosting\Scripts\mongo-backup.yml
```

```
uri: "mongodb://myappuser:YOUR_PASSWORD@127.0.0.1:27017/myappdb?authSource=myappdb"
```

এই ফাইলের Windows File Permissions সীমাবদ্ধ করে রাখবেন।

Task Scheduler-এ নতুন Task তৈরি করুন।

| Settings                             | Value                                                    |
| ------------------------------------ | -------------------------------------------------------- |
| Name                                 | MongoDB Daily Backup                                     |
| Trigger                              | Daily                                                    |
| Time                                 | 03:00 AM                                                 |
| Program                              | powershell.exe                                           |
| Arguments                            | `-NoProfile -File C:\Hosting\Scripts\mongodb-backup.ps1` |
| Run whether user is logged on or not | Enabled                                                  |

এতে প্রতিদিন Backup তৈরি হবে এবং ১৪ দিনের পুরোনো Backup মুছে যাবে।

তবে VPS নষ্ট হলে একই VPS-এর Backup-ও হারাতে পারেন। তাই নিয়মিত Encrypted Backup অন্য Storage বা অন্য Server-এ রাখবেন।

## **STEP 19 — ভবিষ্যতে Project Update করার নিয়ম**

GitHub Repository থেকে Project Update করতে:

```
cd C:\Hosting\Apps\myapp

pm2 stop myapp

git pull --ff-only

npm ci

npm run build
```

Build সফল হলে:

```
pm2 restart myapp --update-env
pm2 save
```

```
pm2 status
```

এই সহজ Update পদ্ধতিতে Build চলাকালীন ওয়েবসাইট কিছু সময় Offline থাকবে। Zero-downtime deployment প্রয়োজন হলে পরবর্তীতে আলাদা Release Folder এবং Blue-Green Deployment করা যাবে।

## **STEP 20 — প্রয়োজনীয় Server Management Commands**

| কাজ                 | Command                   |
| ------------------- | ------------------------- |
| PM2 Status          | `pm2 status`              |
| Live Monitoring     | `pm2 monit`               |
| Application Logs    | `pm2 logs myapp`          |
| Application Restart | `pm2 restart myapp`       |
| Application Stop    | `pm2 stop myapp`          |
| Application Start   | `pm2 start myapp`         |
| PM2 Save            | `pm2 save`                |
| Saved Apps Restore  | `pm2 resurrect`           |
| MongoDB Status      | `Get-Service MongoDB`     |
| MongoDB Restart     | `Restart-Service MongoDB` |
| IIS Manager         | `inetmgr`                 |
| IIS Restart         | `iisreset`                |
| Task Scheduler      | `taskschd.msc`            |
| Windows Services    | `services.msc`            |
| Firewall Manager    | `wf.msc`                  |

## **STEP 21 — সমস্যা হলে Troubleshooting**

| সমস্যা                     | সম্ভাব্য কারণ                                       |
| -------------------------- | --------------------------------------------------- |
| IIS 502.3 Bad Gateway      | Next.js বন্ধ অথবা Backend Port ভুল                  |
| IIS 500.19                 | web.config ভুল বা Module অনুপস্থিত                  |
| IIS 500.50                 | URL Rewrite বা Server Variable Configuration ভুল    |
| IIS 404                    | Website Binding বা Routing সমস্যা                   |
| MongoDB Connection Refused | MongoDB Service বন্ধ                                |
| Authentication Failed      | Database Username, Password বা authSource ভুল       |
| Domain Access হয় না        | DNS অথবা Firewall সমস্যা                            |
| SSL Certificate Failed     | DNS, Port 80 অথবা ACME Validation সমস্যা            |
| Restart-এর পরে Site বন্ধ   | PM2 Startup Task বা Windows User Context ভুল        |
| Login/API Origin Error     | Forwarded Host, HTTPS বা Auth URL ভুল               |
| Streaming দেরিতে আসে       | ARR Response Buffering বা Compression Configuration |

Next.js Backend Test:

```
curl.exe -I http://127.0.0.1:3000
```

Port Check:

```
Get-NetTCPConnection -State Listen |
Where-Object {
    $_.LocalPort -in 80,443,3000,27017
} |
Format-Table LocalAddress,LocalPort,OwningProcess
```

Application Error Check:

```
pm2 logs myapp --lines 100
```

## **STEP 22 — Final Deployment Checklist**

## **Deployment Progress**

## **0%**

0 / 24 ধাপ সম্পন্ন

1\. IIS Web Server Install

2\. Node.js এবং Git Install

3\. MongoDB Server Install

4\. MongoDB Authentication Enable

5\. Database User Create

6\. Project Upload

7\. Environment Variables Setup

8\. Next.js Production Build

9\. PM2 Application Start

10\. PM2 Automatic Startup

11\. PM2 Log Rotation

12\. IIS URL Rewrite Install

13\. IIS ARR Install এবং Enable

14\. IIS Website ও Bindings Create

15\. Reverse Proxy Configure

16\. Firewall Configure

17\. Domain DNS Connect

18\. SSL Certificate Install

19\. HTTPS Redirect Enable

20\. MongoDB Automatic Backup

21\. অন্য ডিভাইস থেকে Website Test

22\. RDP Disconnect Test

23\. VPS Restart এবং Auto Startup Test

24\. Login, API ও Database Test

&#x20;Copy Checklist

## **আপনার VPS-এর জন্য Final Configuration**

| Component           | Configuration                |
| ------------------- | ---------------------------- |
| Operating System    | Windows Server 2022 Standard |
| RAM                 | 8 GB                         |
| Web Server          | IIS                          |
| Reverse Proxy       | ARR 3.0 + URL Rewrite        |
| Application         | Next.js Production           |
| Process Manager     | PM2                          |
| PM2 Instance        | 1                            |
| Database            | MongoDB Community            |
| Database Access     | Localhost + Authentication   |
| Application Port    | 3000 — Private               |
| Database Port       | 27017 — Private              |
| Public Ports        | 80 এবং 443                   |
| SSL                 | Let's Encrypt + Win-ACME     |
| SSL Renewal         | Automatic                    |
| Application Startup | Windows Task Scheduler       |
| Database Startup    | Windows Service              |
| Backup              | Daily                        |
| Backup Retention    | 14 Days                      |

**গুরুত্বপূর্ণ:** আপনার আসল Project Source Code, Domain, VPS IP এবং Next.js Version আমার কাছে নেই। তাই এই গাইডে `myapp`, `myappdb`, `example.com` উদাহরণ হিসেবে ব্যবহার করেছি এবং সাধারণ Node.js-based Next.js Production Deployment ধরে Configuration দিয়েছি। আপনার প্রজেক্টে Custom Server, Standalone Build, WebSocket বা বিশেষ Streaming Feature থাকলে অতিরিক্ত Configuration প্রয়োজন হতে পারে।

সবগুলো ধাপ সঠিকভাবে সম্পন্ন এবং পরীক্ষা করলে RDP থেকে বের হয়ে গেলেও ওয়েবসাইট চালু থাকবে, VPS Restart হলেও Application স্বয়ংক্রিয়ভাবে চালু হবে এবং পৃথিবীর যেকোনো জায়গা থেকে Domain ও HTTPS দিয়ে ওয়েবসাইট Access করা যাবে।