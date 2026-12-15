# Windows VPS Production Hosting Guide
## Next.js + MongoDB + IIS + PM2

Windows Server 2022, 8 GB RAM ধরে প্রস্তুত। `example.com`, `myapp`, `myappdb` এবং IP নিজের তথ্য দিয়ে বদলাবেন। সাধারণ Next.js production build ধরে নির্দেশনা দেওয়া হয়েছে। প্রকৃত প্রজেক্টে পরীক্ষা করা হয়নি।

## 1. Architecture

```text
Internet → Domain/DNS → IIS (80/443) → ARR + URL Rewrite
                                      → Next.js (127.0.0.1:3000), PM2
                                      → MongoDB (127.0.0.1:27017)
```

## 2. প্রয়োজনীয় সফটওয়্যার

- [Node.js LTS](https://nodejs.org/en/download) — প্রজেক্টের সঙ্গে সামঞ্জস্যপূর্ণ সংস্করণ
- [Git](https://git-scm.com/download/win)
- [MongoDB Community](https://www.mongodb.com/try/download/community)
- [MongoDB Shell](https://www.mongodb.com/try/download/shell)
- [MongoDB Compass (optional)](https://www.mongodb.com/try/download/compass)
- [MongoDB Database Tools](https://www.mongodb.com/try/download/database-tools)
- [IIS URL Rewrite](https://www.iis.net/downloads/microsoft/url-rewrite)
- [IIS ARR](https://www.iis.net/downloads/microsoft/application-request-routing)
- [Win-ACME](https://www.win-acme.com/)

## 3. IIS Install

Administrator PowerShell:

```powershell
Install-WindowsFeature Web-Server -IncludeManagementTools
Install-WindowsFeature Web-WebSockets,Web-Http-Logging,Web-Request-Monitor,Web-Filtering,Web-Stat-Compression,Web-Dyn-Compression
Set-Service W3SVC -StartupType Automatic
Start-Service W3SVC
inetmgr
```

Browser-এ `http://localhost` পরীক্ষা করুন। Node.js ও Git install করে নতুন PowerShell-এ `node -v`, `npm -v`, `git --version` চালান।

## 4. Folder structure

```powershell
New-Item -ItemType Directory -Force C:\Hosting\Apps,C:\Hosting\Proxy,C:\Hosting\Logs,C:\Hosting\Backups,C:\Hosting\Scripts,C:\Hosting\Tools,C:\Hosting\Proxy\myapp
```

```text
C:\Hosting\
  Apps\myapp\                 # Source, .env, .next, node_modules
  Proxy\myapp\web.config      # IIS physical path
  Logs\
  Backups\
  Scripts\
  Tools\
```

IIS physical path-এ source code বা secrets রাখবেন না।

## 5. MongoDB Install and Security

MSI installer: Complete → Install MongoD as a Service → Network Service → MongoDB। নতুন installation ধরে:

```powershell
Get-Service MongoDB
Set-Service MongoDB -StartupType Automatic
Start-Service MongoDB
mongosh
```

MongoDB shell:

```javascript
use admin
db.createUser({user:"serveradmin",pwd:passwordPrompt(),roles:[{role:"root",db:"admin"}]})
use myappdb
db.createUser({user:"myappuser",pwd:passwordPrompt(),roles:[{role:"readWrite",db:"myappdb"}]})
exit
```

`C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg` Administrator হিসেবে edit করুন। বিদ্যমান settings বজায় রেখে duplicate key ছাড়া:

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1
security:
  authorization: enabled
```

```powershell
Restart-Service MongoDB
mongosh --host 127.0.0.1 --username myappuser --authenticationDatabase myappdb myappdb
```

Password দিয়ে connection পরীক্ষা করুন। বিদ্যমান production database হলে user তৈরির আগে backup ও বর্তমান authentication configuration যাচাই করুন।

## 6. Project Upload

ZIP/RDP দিয়ে `C:\Hosting\Apps\myapp`-এ extract করুন, অথবা:

```powershell
cd C:\Hosting\Apps
git clone https://github.com/USERNAME/REPOSITORY.git myapp
cd myapp
```

পুরোনো node_modules বা .next upload করার প্রয়োজন নেই।

## 7. Environment variables

```powershell
notepad .env.production.local
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```dotenv
NODE_ENV=production
MONGODB_URI=mongodb://myappuser:YOUR_PASSWORD@127.0.0.1:27017/myappdb?authSource=myappdb
NEXT_PUBLIC_APP_URL=https://example.com
AUTH_URL=https://example.com
AUTH_SECRET=YOUR_RANDOM_SECRET
```

প্রজেক্ট অনুযায়ী variable names বদলান। URI password URL-encode করুন। Secrets Git-এ commit করবেন না; Windows ACL দিয়ে সীমাবদ্ধ রাখুন।

## 8. Next.js Production Build

```powershell
cd C:\Hosting\Apps\myapp
npm ci
npm run build
npm run start -- --hostname 127.0.0.1 --port 3000
```

Lockfile না থাকলে `npm install` ব্যবহার করুন। `http://127.0.0.1:3000` পরীক্ষা করে Ctrl+C দিন। Production-এ npm run dev নয়।

## 9. PM2 Configure

```powershell
npm install -g pm2
pm2 -v
notepad ecosystem.config.cjs
```

```javascript
module.exports = {
  apps: [{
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
    env: { NODE_ENV: "production", PORT: 3000 }
  }]
};
```

```powershell
pm2 start ecosystem.config.cjs
pm2 save
pm2 status
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 20M
pm2 set pm2-logrotate:retain 10
pm2 set pm2-logrotate:compress true
pm2 save
```

## 10. PM2 auto startup on Windows

Windows Task Scheduler ব্যবহার করুন। PM2 চালানো একই Windows account থেকে:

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
taskschd.msc
```

Create Task → Name: PM2 Auto Startup; same Windows user; Run whether user is logged on or not; Trigger: At startup (delay 30 seconds); Action: Start a program; Program: `C:\Windows\System32\cmd.exe`; Arguments: `/c C:\Hosting\Scripts\pm2-startup.cmd`; Start in: `C:\Hosting\Scripts`। Task failure retry 1 minute দিন। অপ্রয়োজনীয় time limit বন্ধ করুন। Windows password দিন।

RDP disconnect, logoff এবং reboot আলাদাভাবে পরীক্ষা করুন। Task Scheduler/PM2 daemon account বা session সমস্যা হলে dedicated Windows service wrapper প্রয়োজন হতে পারে। শুধু pm2 save করলেই reboot persistence নিশ্চিত হয় না।

## 11. IIS ARR and URL Rewrite

URL Rewrite প্রথমে, ARR 3.0 পরে install করুন। IIS Manager আবার খুলুন। Server Name → Application Request Routing Cache → Server Proxy Settings → Enable Proxy → Apply।

```powershell
& "$env:windir\System32\inetsrv\appcmd.exe" set config -section:system.webServer/proxy /enabled:true /preserveHostHeader:true /commit:apphost
```

## 12. IIS Website and Bindings

Sites → Add Website:

| Field | Value |
|---|---|
| Site name | MyApp |
| Physical path | C:\Hosting\Proxy\myapp |
| Type | http |
| IP | All Unassigned |
| Port | 80 |
| Host name | example.com |

Bindings → Add → http, 80, www.example.com। Application Pools → MyApp → Basic Settings: No Managed Code, Integrated। Advanced Settings: AlwaysRunning, Idle Time-out 0। Proxy folder-এ IIS application pool-এর read permission নিশ্চিত করুন।

## 13. Reverse Proxy web.config

Server level URL Rewrite → View Server Variables → Add `HTTP_X_FORWARDED_PROTO` ও `HTTP_X_FORWARDED_HOST`।

```powershell
notepad C:\Hosting\Proxy\myapp\web.config
```

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="ACME Challenge" stopProcessing="true">
          <match url="^\.well-known/acme-challenge/.*" />
          <action type="None" />
        </rule>
        <rule name="NextJS HTTPS Proxy" stopProcessing="true">
          <match url="(.*)" />
          <conditions><add input="{HTTPS}" pattern="^ON$" /></conditions>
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
```

```powershell
curl.exe -I -H "Host: example.com" http://127.0.0.1
```

## 14. Firewall

```powershell
New-NetFirewallRule -DisplayName "Web Server HTTP" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow
New-NetFirewallRule -DisplayName "Web Server HTTPS" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow
```

Provider cloud firewall-এও 80/443 allow করুন। 3000 ও 27017 public করবেন না। RDP 3389 trusted IP-তে সীমাবদ্ধ করুন, তবে নিজের access হারাবেন না।

## 15. Domain DNS

| Type | Name | Value | TTL |
|---|---|---|---|
| A | @ | YOUR_VPS_PUBLIC_IPV4 | Auto |
| CNAME | www | example.com | Auto |

Cloudflare হলে প্রথমে DNS Only। ভুল A/AAAA records সরান।

```powershell
nslookup example.com 1.1.1.1
nslookup www.example.com 8.8.8.8
```

অন্য ডিভাইস থেকে http://example.com পরীক্ষা করুন। SSL চালুর আগে sensitive login/data submit করবেন না।

## 16. HTTPS / SSL

Win-ACME extract: `C:\Hosting\Tools\win-acme`। Administrator PowerShell:

```powershell
cd C:\Hosting\Tools\win-acme
.\wacs.exe
```

N: Create certificate (default settings) → MyApp IIS site → root এবং www binding নির্বাচন → email ও terms। HTTPS binding এবং renewal scheduled task পরীক্ষা করুন। HTTP-01 validation-এর জন্য port 80 ও ACME challenge path accessible থাকতে হবে। প্রয়োজন হলে Win-ACME filesystem validation configuration ব্যবহার করুন।

## 17. Force HTTPS

SSL সফল হওয়ার পর web.config-এ ACME Challenge rule-এর পরে, অন্য proxy rules-এর আগে যোগ করুন:

```xml
<rule name="Force HTTPS" stopProcessing="true">
  <match url="(.*)" />
  <conditions><add input="{HTTPS}" pattern="^OFF$" /></conditions>
  <action type="Redirect" url="https://{HTTP_HOST}/{R:1}" appendQueryString="true" redirectType="Permanent" />
</rule>
```

https://example.com এবং https://www.example.com পরীক্ষা করুন। Cloudflare proxy চালু করলে Full (strict) ব্যবহার করুন; Flexible নয়।

## 18. MongoDB Daily Backup

Database Tools install করুন। `C:\Hosting\Scripts\mongo-backup.yml`:

```yaml
uri: "mongodb://myappuser:YOUR_PASSWORD@127.0.0.1:27017/myappdb?authSource=myappdb"
```

`C:\Hosting\Scripts\mongodb-backup.ps1`:

```powershell
$timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$backupPath = 'C:\Hosting\Backups'
$archive = "$backupPath\myappdb_$timestamp.gz"
mongodump --config="C:\Hosting\Scripts\mongo-backup.yml" --db=myappdb --archive="$archive" --gzip
if ($LASTEXITCODE -ne 0) { throw 'MongoDB backup failed.' }
Get-ChildItem $backupPath -Filter 'myappdb_*.gz' | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } | Remove-Item -Force
```

Task Scheduler → MongoDB Daily Backup → Daily 03:00 → powershell.exe → `-NoProfile -File C:\Hosting\Scripts\mongodb-backup.ps1` → Run whether user is logged on or not। Task account-এর PATH-এ mongodump রাখুন বা full path দিন। Credentials ও backups ACL দিয়ে সুরক্ষিত করুন। আলাদা server/storage-এ encrypted backup রাখুন এবং test database-এ restore পরীক্ষা করুন।

## 19. Project Update

Update-এর আগে database এবং বর্তমান working release backup রাখুন।

```powershell
cd C:\Hosting\Apps\myapp
pm2 stop myapp
git pull --ff-only
npm ci
npm run build
```

প্রতিটি command সফল হলে তবেই পরেরটি চালান। Build সফল হলে:

```powershell
pm2 restart myapp --update-env
pm2 save
pm2 status
```

Build ব্যর্থ হলে পূর্বের working release restore করুন। এই পদ্ধতিতে downtime হবে। Zero-downtime চাইলে পৃথক release folders ও blue-green deployment প্রয়োজন।

## 20. Management Commands

| কাজ | Command |
|---|---|
| Status | `pm2 status` |
| Monitor | `pm2 monit` |
| Logs | `pm2 logs myapp` |
| Restart | `pm2 restart myapp` |
| Stop | `pm2 stop myapp` |
| Start | `pm2 start myapp` |
| Save | `pm2 save` |
| Restore | `pm2 resurrect` |
| DB status | `Get-Service MongoDB` |
| DB restart | `Restart-Service MongoDB` |
| IIS Manager | `inetmgr` |
| IIS restart (all sites affected) | `iisreset` |
| Task Scheduler | `taskschd.msc` |
| Services | `services.msc` |
| Firewall | `wf.msc` |

## 21. Troubleshooting

| সমস্যা | পরীক্ষা |
|---|---|
| 502.3 | PM2 status ও backend port |
| 500.19 | web.config syntax ও IIS modules |
| 500.50 | URL Rewrite allowed variables |
| 404 | Site binding ও routing |
| MongoDB connection refused | MongoDB service |
| Authentication failed | Credentials, authSource |
| Domain not working | DNS ও firewall |
| SSL failed | DNS, port 80, ACME path |
| Reboot-এর পরে offline | Startup task, account, PM2_HOME |
| Login/API origin error | Forwarded host/proto, AUTH_URL |
| Streaming delay | ARR buffering/compression |

```powershell
curl.exe -I http://127.0.0.1:3000
curl.exe -I -H "Host: example.com" http://127.0.0.1
pm2 logs myapp --lines 100
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 80,443,3000,27017 } | Format-Table LocalAddress,LocalPort,OwningProcess
```

## 22. Final Deployment Checklist

- [ ] IIS install
- [ ] Node.js ও Git install
- [ ] MongoDB install
- [ ] MongoDB authentication
- [ ] Database application user
- [ ] Project upload
- [ ] Environment variables
- [ ] Production build
- [ ] PM2 online
- [ ] PM2 startup task
- [ ] PM2 log rotation
- [ ] URL Rewrite
- [ ] ARR enabled
- [ ] IIS site and bindings
- [ ] Reverse proxy
- [ ] Firewall
- [ ] DNS
- [ ] SSL and renewal
- [ ] HTTPS redirect
- [ ] Backup and restore test
- [ ] External device test
- [ ] RDP disconnect and logoff test
- [ ] VPS reboot test before RDP login
- [ ] Login, API, database and upload test

## Final configuration

IIS public 80/443; Next.js localhost 3000; MongoDB localhost 27017 + authentication; PM2 single fork instance (1500 MB restart threshold, tune after monitoring); Windows Task Scheduler startup; MongoDB Windows Service; Let's Encrypt HTTPS; daily backups with 14-day local retention and separate offsite backup।

**সীমাবদ্ধতা:** প্রকৃত domain, VPS public IP, source code ও Next.js version দেওয়া হয়নি। Custom server, standalone output, WebSocket, streaming, বড় upload বা বিশেষ auth configuration থাকলে অতিরিক্ত setup লাগতে পারে। Server-এ বাস্তব deployment ও reboot test ছাড়া live থাকার নিশ্চয়তা দেওয়া যায় না।
