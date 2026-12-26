import type { Module } from "../../catalog";
import { kit, md } from "../kit";

/**
 * SOC Analyst track, part 1 (modules 1–4). The whole course follows ONE fictional intrusion, case TR-0417 at
 * “Tarang Retail”, an invented Indian retailer: every module is a chapter of the same investigation, so learners meet
 * the same host, user, domain and IP again in packets, event logs, ATT&CK, SIEM queries, triage, IR and the final report.
 *
 * Every company, person, domain and IP in the case is invented. Attacker IPs come from the documentation ranges
 * (RFC 5737: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) and attacker domains are always written defanged, so
 * nothing here points at a real system. Windows paths use doubled backslashes because they sit inside JS strings.
 */
const { lesson, mod, text, tip, note, warn, points, scenario, quiz, cards, activity, choices, sort, spot } = kit();
const code = (title: string, language: string, body: string) => ({ type: "code" as const, title, language, body: md(body) });
/** A question interviewers really ask, with the answer we would want to hear. */
const iq = (question: string, answer: string) => note(`Interview question: ${question}`, answer);

export const SOC_MODULES_PART1: Module[] = [
  mod("soc-m0", "Your first shift: the role and case TR-0417", [
    lesson("soc-l0", "What a SOC analyst does, and the case you will solve", 15, [
      text(`
        A **Security Operations Centre (SOC)** is the team that watches an organisation’s systems around the clock and reacts when something looks like an attack. As a **Level 1 (L1) analyst**, your job is to look at alerts as they arrive, decide which ones are real, gather the evidence, and either close them with a clear note or escalate them to Level 2.

        **A typical L1 shift:** you take over from the previous shift and read their handover notes, work through the alert queue in your SIEM (the tool that collects every log in one place), look up suspicious IPs, domains and files, write ticket notes, and escalate anything real, quickly and with evidence.

        | Level | What they do |
        |---|---|
        | L1 analyst | Monitors alerts, triages them, closes false alarms and escalates real ones with evidence |
        | L2 analyst / incident responder | Investigates escalated incidents in depth, contains attacks, tunes detections |
        | L3 / threat hunter / detection engineer | Hunts for attackers no alert caught, writes new detection rules, leads big incidents |
        | SOC manager | Runs shifts, staffing, reporting and the relationship with clients or leadership |

        ## How this course works: one breach, start to finish
        Most courses teach ports in one chapter and ransomware in another, and you never see how they connect. Here you will investigate **one attack from the first suspicious packet to the final incident report**.
      `),
      scenario("Case file TR-0417 · Tarang Retail (a fictional company)", `
        **Tarang Retail** is an invented mid-sized retailer with 40 stores, an online shop and about 600 employees. Its SOC is a small team, and tonight you join it as the new L1 analyst.

        **17 April, 08:58 IST.** Priya Nair in Accounts receives an email: *“GST invoice 8841 pending, action required today.”* It has a ZIP file attached.

        **17 April, 09:14.** Priya’s laptop **PRIYA-LT** (10.20.4.37) starts talking to a website nobody at Tarang has heard of.

        Over the next nine modules you will follow this attack through the network traffic, the Windows and Linux logs, the MITRE ATT&CK framework, your SIEM, the alert queue, the email itself and the response. In the incident-response module, **you write the final incident report.**

        *Every company, person, domain and IP address in this case is invented for training.*
      `),
      text(`
        ## How SOC analysts are hired in India
        Security operations work at Indian companies is done by **managed security service providers (MSSPs)** and the security practices of IT service companies, which run SOCs for many clients at once, and by **in-house SOCs** at banks, fintechs, telecoms and global capability centres (GCCs). Most fresher roles are L1 analyst roles.

        1. **Online test:** aptitude and reasoning, plus multiple-choice questions on networking, operating systems and security basics.
        2. **Technical interview:** ports and protocols, the TCP handshake, common attacks, Windows event IDs, and often **a log or an alert to analyse while you talk**.
        3. **Scenario round** (at some companies): “You see 500 failed logins in five minutes. What do you do?”
        4. **HR interview:** shift work (SOCs run 24×7, so most L1 roles have rotating night shifts), relocation, and any service agreement.
      `),
      warn("Be honest with yourself about shifts", "Attackers don’t keep office hours, so SOCs never close. Most fresher SOC roles involve rotating shifts, including nights and weekends. Interviewers ask about this directly, and an honest answer matters more than an eager one."),
      quiz("An alert fires at 2 a.m. What is the L1 analyst’s first job?", ["Triage it: check whether it is real, gather the evidence, then close or escalate", "Shut down the affected server immediately", "Wait for the morning shift", "Email every employee"], "L1 decides quickly and with evidence whether an alert is real. Containment actions usually follow a playbook or an L2 decision."),
      points(["A SOC watches systems 24×7 and responds to attacks", "L1 triages alerts, closes false alarms and escalates real ones with evidence", "This course follows one fictional attack, case TR-0417, from start to finish", "Hiring tests networking, operating systems, attacks and live log analysis"]),
    ]),
  ]),

  mod("soc-m1", "Chapter 1 · Networking: the traffic never lies", [
    lesson("soc-l1", "TCP/IP, ports and the handshake", 25, [
      text(`
        Every attack uses a network at some point: to deliver the email, to download the malware, to send commands and to steal data. If you can read network traffic, attackers have far fewer places to hide.

        ## Two models interviewers ask about
        | OSI layer | TCP/IP layer | Examples | What you look at as an analyst |
        |---|---|---|---|
        | 7 Application, 6 Presentation, 5 Session | Application | HTTP, DNS, SMTP, SSH, TLS | Domains, URLs, user agents, email headers |
        | 4 Transport | Transport | TCP, UDP | Ports, connection states, handshakes |
        | 3 Network | Internet | IP, ICMP | Source and destination IPs, routing |
        | 2 Data link, 1 Physical | Link | Ethernet, Wi-Fi, MAC addresses | Rarely, mostly for local attacks |

        **IP address:** identifies a device (10.20.4.37 is PRIYA-LT). Private ranges, which never appear on the public internet, are **10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16**. Anything else is a public address, worth a closer look when an internal laptop talks to it.

        **Port:** identifies the service on that device. A connection is described by five things, the **5-tuple**: source IP, source port, destination IP, destination port and protocol.

        ## TCP vs UDP
        **TCP** sets up a connection first with the **three-way handshake**, then guarantees delivery in order: web, email, SSH, RDP, SMB. **UDP** just sends, with no handshake: DNS lookups, NTP time sync, video calls.
      `),
      code("The three-way handshake, and how a port scan looks", "text", `
        Normal connection:
          10.20.4.37:51544  ->  203.0.113.45:443   SYN        "I'd like to talk"
          203.0.113.45:443  ->  10.20.4.37:51544   SYN, ACK   "Sure, I'm listening"
          10.20.4.37:51544  ->  203.0.113.45:443   ACK        "Great, here we go"

        A port scan (one source trying many ports quickly):
          198.51.100.23  ->  10.20.1.15:21    SYN   <- RST, ACK   (closed)
          198.51.100.23  ->  10.20.1.15:22    SYN   <- SYN, ACK   (OPEN)
          198.51.100.23  ->  10.20.1.15:23    SYN   <- RST, ACK   (closed)
          198.51.100.23  ->  10.20.1.15:80    SYN   <- SYN, ACK   (OPEN)
          ... hundreds of ports in seconds, never completing the handshake
      `),
      cards("Ports every SOC analyst knows by heart", [
        ["22", "SSH: secure remote shell (Linux servers). Brute-force target."],
        ["25", "SMTP: sending email between mail servers"],
        ["53", "DNS: name lookups (UDP, and TCP for big answers). Abused for tunnelling."],
        ["80 / 443", "HTTP / HTTPS: web traffic. Most malware hides its command traffic here."],
        ["445", "SMB: Windows file sharing. Used for lateral movement and by ransomware worms."],
        ["3389", "RDP: Windows Remote Desktop. Exposed RDP is a top ransomware entry point."],
        ["88 / 389", "Kerberos / LDAP: Active Directory logins and directory lookups"],
        ["5985 / 5986", "WinRM: remote PowerShell (HTTP / HTTPS)"],
        ["3306 / 1433", "MySQL / Microsoft SQL Server: databases that should never face the internet"],
        ["21 / 23", "FTP / Telnet: old protocols that send passwords in plain text"],
      ]),
      quiz("One external IP sends SYN packets to 1,000 different ports on a server within 10 seconds and never completes a handshake. What is this?", ["A port scan (reconnaissance)", "A normal web visit", "A DNS lookup", "A file download"], "Many SYNs to many ports from one source, with no completed handshakes, is the classic signature of a SYN scan."),
      quiz("Which pair is correct?", ["RDP uses TCP 3389 and SMB uses TCP 445", "RDP uses 22 and SMB uses 80", "DNS uses 443 and HTTPS uses 53", "SSH uses 3389"], "RDP 3389, SMB 445, SSH 22, DNS 53, HTTPS 443. Expect several of these in every SOC interview."),
      iq("What happens when you type a website address into a browser?", `
        A good answer moves through the layers: the browser checks its cache, then asks a **DNS** resolver for the domain’s IP address; the computer opens a **TCP** connection to that IP on port **443** with the three-way handshake; **TLS** sets up encryption and checks the server’s certificate; the browser sends an **HTTP** GET request; the server replies with a status code (200 OK) and the page. Mention where a SOC can see each step: DNS logs, firewall or proxy logs, and the TLS server name (SNI).
      `),
    ]),
    lesson("soc-l2", "DNS and HTTP through an analyst’s eyes", 25, [
      text(`
        ## DNS: the internet’s phone book, and the attacker’s favourite
        Before PRIYA-LT can contact a server by name, it asks DNS. That makes DNS logs one of the best early-warning signals you have, because **almost every piece of malware has to look up its server first**.

        | Record | Holds | Why you care |
        |---|---|---|
        | A / AAAA | The IPv4 / IPv6 address of a name | Where the traffic really goes |
        | CNAME | An alias pointing to another name | Phishing pages hide behind chains of these |
        | MX | The mail servers for a domain | Used when checking where an email really came from |
        | TXT | Free text, including SPF and DMARC email policies | Also abused to carry data in DNS tunnelling |
        | PTR | The name for an IP (reverse lookup) | Quick context about an unknown IP |

        **What suspicious DNS looks like:**
        - **Lookalike domains:** tarang-billing[.]in pretending to be tarangretail.in; letters swapped (rn for m, 0 for o).
        - **Newly registered domains:** a domain created three days ago is far riskier than one that is ten years old. Check the WHOIS creation date.
        - **Long random subdomains** like x7f2k9qz31.cdn-update[.]top, or hundreds of TXT lookups: signs of **DNS tunnelling**, where data is smuggled out inside DNS queries.
        - **Regular timing:** the same lookup every 60 seconds, day and night, is a machine, not a person.

        ## HTTP: what the request tells you
        Even when traffic is encrypted with HTTPS, proxies and firewalls usually log the domain (from the TLS **SNI** field), and some decrypt and log the full URL.
      `),
      code("Reading an HTTP request and response", "http", `
        GET /update/check.php?id=PRIYA-LT HTTP/1.1
        Host: cdn-update[.]top
        User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) WindowsPowerShell/5.1
        Accept: */*

        HTTP/1.1 200 OK
        Content-Type: application/octet-stream
        Content-Length: 284160

        What an analyst notices:
        - The User-Agent says WindowsPowerShell: a script, not a person in a browser, made this request
        - The URL sends the computer's name to an unknown site
        - The reply is a 284 KB binary file (octet-stream), not a web page
      `),
      cards("HTTP status codes in investigations", [
        ["200", "OK: the request worked. A 200 for a malware download means the file arrived."],
        ["301 / 302", "Redirect: phishing links often bounce through several before the fake login page"],
        ["401 / 403", "Unauthorised / forbidden: many in a row can mean someone is guessing logins or probing"],
        ["404", "Not found: hundreds from one IP usually means a scanner looking for weak pages"],
        ["500", "Server error: a burst of them during odd requests can mean someone is attacking the application"],
      ]),
      quiz("PRIYA-LT looks up the same unknown domain every 60 seconds, all night, while Priya is at home. What does this most likely mean?", ["Automated software, possibly malware, is checking in with its server (beaconing)", "Priya is browsing at night", "DNS is broken", "The domain is very popular"], "Perfectly regular timing with no user present is the signature of beaconing to a command-and-control (C2) server."),
      quiz("A request’s User-Agent contains “WindowsPowerShell/5.1”. What does that tell you?", ["A PowerShell script made the request, not a person using a browser", "The user has an old browser", "The website is safe", "It came from a phone"], "Office workers rarely fetch files with PowerShell. Combined with an unknown domain and a binary download, it is a strong signal."),
    ]),
    lesson("soc-l3", "Wireshark: Chapter 1 of the case", 30, [
      text(`
        **Wireshark** is the free, standard tool for reading packet captures (PCAP files). In a real SOC you might pull a capture from a network sensor or an EDR tool; in this lesson you read an excerpt from the capture of PRIYA-LT on the morning of 17 April.

        ## Display filters you will use every day
      `),
      code("Wireshark display filters", "text", `
        ip.addr == 10.20.4.37                       everything to or from PRIYA-LT
        dns                                         only DNS traffic
        dns.qry.name contains "update"              DNS lookups containing a word
        http.request                                only HTTP requests
        http.request.method == "POST"               data being sent out
        tls.handshake.type == 1                     TLS "Client Hello" (start of HTTPS)
        tls.handshake.extensions_server_name        show the domain inside HTTPS (SNI)
        tcp.flags.syn == 1 && tcp.flags.ack == 0    connection attempts (spot scans)
        tcp.port == 445 || tcp.port == 3389         SMB and RDP (lateral movement)
        !(ip.addr == 10.20.0.0/16)                  hide internal-only traffic

        Menus worth knowing:
        Statistics > Conversations         who talked to whom, and how much
        Statistics > Protocol Hierarchy    what kinds of traffic are in the file
        Right-click > Follow > TCP Stream  read one conversation as text
        File > Export Objects > HTTP       pull out files sent over plain HTTP
      `),
      scenario("Case TR-0417 · the capture from PRIYA-LT, 17 April", `
        You filter on **ip.addr == 10.20.4.37** and look at the minutes after 09:14.
      `),
      code("Capture excerpt (simplified Wireshark view)", "text", `
        No.  Time      Source        Destination    Proto  Info
        201  09:14:07  10.20.4.37    10.20.0.10     DNS    Standard query A cdn-update[.]top
        202  09:14:07  10.20.0.10    10.20.4.37     DNS    Response A 203.0.113.45
        203  09:14:07  10.20.4.37    203.0.113.45   TCP    51544 -> 80 [SYN]
        204  09:14:07  203.0.113.45  10.20.4.37     TCP    80 -> 51544 [SYN, ACK]
        205  09:14:07  10.20.4.37    203.0.113.45   TCP    51544 -> 80 [ACK]
        206  09:14:07  10.20.4.37    203.0.113.45   HTTP   GET /update/check.php?id=PRIYA-LT
        212  09:14:08  203.0.113.45  10.20.4.37     HTTP   200 OK (application/octet-stream)
        240  09:15:09  10.20.4.37    203.0.113.45   TLS    Client Hello (SNI=cdn-update[.]top)
        311  09:16:09  10.20.4.37    203.0.113.45   TLS    Client Hello (SNI=cdn-update[.]top)
        377  09:17:09  10.20.4.37    203.0.113.45   TLS    Client Hello (SNI=cdn-update[.]top)
        ...  every 60 seconds after this
      `),
      text(`
        **What the capture tells you, line by line:**
        1. **201–202:** PRIYA-LT asks Tarang’s own DNS server (10.20.0.10) for cdn-update[.]top and gets 203.0.113.45.
        2. **203–205:** a completed TCP handshake to that IP on port 80 (plain HTTP).
        3. **206–212:** the GET request from the last lesson, answered with a binary file. Export it with **File → Export Objects → HTTP**, and **don’t open it**: you will analyse it safely in Chapter 6.
        4. **240 onwards:** an HTTPS connection to the same server **every 60 seconds**. You can’t read inside it, but the regular timing and the SNI tell the story: this is **beaconing to a command-and-control (C2) server**.

        Write your first two **indicators of compromise (IOCs)** on the case board: **cdn-update[.]top** and **203.0.113.45**.
      `),
      tip("Always defang indicators", "When you paste a malicious domain or URL into a ticket, chat or report, write it defanged: cdn-update[.]top, hxxp://203.0.113[.]45/update. Nobody can click it by accident, and email and chat tools won’t turn it into a live link."),
      quiz("Which Wireshark filter shows the domains PRIYA-LT contacted over HTTPS?", ["tls.handshake.extensions_server_name", "http.request", "tcp.port == 445", "dns.flags.response == 0"], "The SNI field in the TLS Client Hello carries the domain name even though the rest of the session is encrypted."),
      quiz("Why is plain HTTP on port 80 especially useful to an analyst here?", ["It isn’t encrypted, so you can see the URL and even extract the downloaded file", "It is always malicious", "It is faster to capture", "Wireshark can’t read HTTPS at all, even its domain"], "With HTTP you see everything. With HTTPS you usually see the domain (SNI), IPs, timing and sizes, but not the content."),
      activity("Practise on real, safe-to-read captures", `
        1. Install Wireshark (free, wireshark.org) inside a virtual machine if you can.
        2. Open the sample captures on the Wireshark wiki (search “Wireshark SampleCaptures”) and practise the filters above.
        3. When you are confident, try a beginner exercise from **malware-traffic-analysis.net**, a long-running site of real malware captures with answers. Its files contain real malware: keep them inside a VM, never on your main computer, and read the site’s warnings first.
        4. Write down: which hosts were infected, which domains and IPs were used, and the first suspicious time. That is the start of your first portfolio write-up.
      `),
      points(["DNS logs show almost every infection early, because malware must look up its server", "Regular timing (every 60 seconds) means a machine is beaconing", "HTTP shows everything; HTTPS still shows domain, IP, timing and size", "Defang every indicator you write down"]),
    ]),
  ]),

  mod("soc-m2", "Chapter 2 · Windows and Linux: what the endpoint saw", [
    lesson("soc-l4", "Windows event logs: the IDs that matter", 30, [
      text(`
        The network showed you **what** PRIYA-LT talked to. The endpoint logs show **who ran what**. Windows records security activity in the **Security** event log (Event Viewer → Windows Logs → Security), and SOCs collect these into the SIEM.

        ## Logons: 4624 and 4625
        **4624** is a successful logon and **4625** a failed one. Both include a **logon type**, which tells you *how* someone logged on:

        | Logon type | Meaning | Why it matters |
        |---|---|---|
        | 2 | Interactive: at the keyboard | Normal for a user at their own PC |
        | 3 | Network: e.g. opening a shared folder | Normal, but lots of them to many PCs suggests lateral movement |
        | 4 / 5 | Batch (scheduled task) / Service | Expected for service accounts; odd for a person’s account |
        | 7 | Unlock | The user unlocked their screen |
        | 10 | RemoteInteractive: RDP | Who is using Remote Desktop, from where? |
        | 11 | Cached credentials | Laptop logging on without reaching the domain controller |

        A 4625 also has a **status code**: **0xC000006A** means the user exists but the password was wrong, and **0xC0000064** means the user name doesn’t exist. Many 0xC0000064 failures across many user names is someone guessing names.
      `),
      cards("Windows event IDs worth memorising", [
        ["4624 / 4625", "Successful / failed logon (check the logon type and source IP)"],
        ["4634 / 4647", "Logoff / user-initiated logoff"],
        ["4648", "Logon with explicitly supplied credentials (runas, or attackers reusing stolen passwords)"],
        ["4672", "Special (admin) privileges assigned at logon"],
        ["4688", "A new process was created. With command-line auditing on, shows the full command."],
        ["4720", "A user account was created"],
        ["4728 / 4732", "A member was added to a domain security group / a local group such as Administrators"],
        ["4740", "An account was locked out (often after brute force)"],
        ["7045 (System log)", "A new service was installed: a favourite way to keep malware running"],
        ["1102", "The Security log was cleared. Almost never innocent."],
        ["4104 (PowerShell log)", "PowerShell script block logging: the actual script that ran, even if it was encoded"],
      ]),
      text(`
        **Sysmon**, a free Microsoft tool many SOCs deploy, adds richer events: **1** process created (with file hashes), **3** network connection, **11** file created, **22** DNS query. If a SOC has Sysmon, you can often link a process directly to the domain it contacted.
      `),
      scenario("Case TR-0417 · PRIYA-LT’s Security log, 17 April", `
        You search PRIYA-LT’s logs for new processes (4688) around 09:14, the time of the first DNS lookup.
      `),
      code("Event 4688 (simplified)", "text", `
        09:13:58  EventID 4688  Host PRIYA-LT  User TARANG\\priya.n
          New Process:    C:\\Windows\\System32\\cmd.exe
          Parent Process: C:\\Windows\\explorer.exe
          Command Line:   cmd.exe /c Invoice_8841.pdf.lnk

        09:14:02  EventID 4688  Host PRIYA-LT  User TARANG\\priya.n
          New Process:    C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe
          Parent Process: C:\\Windows\\System32\\cmd.exe
          Command Line:   powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQA...

        09:14:09  EventID 4688  Host PRIYA-LT  User TARANG\\priya.n
          New Process:    C:\\Users\\priya.n\\AppData\\Roaming\\WinUpdate\\wuhelper.exe
          Parent Process: C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe
      `),
      text(`
        **Read the process tree, parent to child:** explorer.exe (Priya double-clicked a file) → cmd.exe running **Invoice_8841.pdf.lnk** → PowerShell with **-nop -w hidden -enc** (no profile, hidden window, encoded command) → a new program, **wuhelper.exe**, running from Priya’s **AppData** folder.

        Each step is a red flag on its own: a “PDF” that is really a **.lnk shortcut** (the double extension hides it); PowerShell told to **hide its window** and **encode its command**; and an “update helper” running from a user’s AppData, where real Windows updates never live. Seconds later, the DNS lookup you saw in Chapter 1 begins.
      `),
      quiz("Which logon type in a 4624 event means someone connected with Remote Desktop?", ["10", "2", "3", "5"], "Type 10 (RemoteInteractive) is RDP. Type 3 is network access like a file share; type 2 is at the keyboard."),
      quiz("Which part of the 4688 events most strongly suggests malicious PowerShell?", ["The -w hidden and -enc options: a hidden window and an encoded command", "That PowerShell exists on the laptop", "That the user name is priya.n", "That the event ID is 4688"], "Administrators sometimes use encoded commands, but an encoded, hidden PowerShell started by a document shortcut in a user’s session is a strong malicious pattern."),
      quiz("Event 1102 appears on a server at 03:10. What should you think?", ["Someone cleared the Security log, often to hide their tracks: investigate who and why", "The server rebooted", "A user changed their password", "It is a routine backup"], "Clearing the Security log is rare in normal operations and is a known attacker technique (ATT&CK T1070.001)."),
    ]),
    lesson("soc-l5", "Processes, users and the Windows command line", 25, [
      text(`
        Logs tell you the past. On a live machine, an L2 analyst or an EDR console lets you check what is happening **now**. You should know the commands even if your SOC uses an EDR tool, because interviews ask about them.
      `),
      code("Windows triage commands (cmd and PowerShell)", "powershell", `
        whoami /all                          who am I, which groups, which privileges
        net user                             local user accounts
        net localgroup administrators        who has admin rights on this machine
        tasklist /v                          running processes with their users
        netstat -ano                         network connections with process IDs (PIDs)
        schtasks /query /fo LIST /v          scheduled tasks (persistence hides here)
        reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run     programs that start at logon

        Get-Process | Sort-Object CPU -Descending | Select-Object -First 10
        Get-NetTCPConnection -State Established | Select-Object LocalPort, RemoteAddress, RemotePort, OwningProcess
        Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20
        Get-FileHash .\\wuhelper.exe -Algorithm SHA256
      `),
      scenario("Case TR-0417 · what is running on PRIYA-LT now", `
        Your L2 colleague runs **netstat -ano** on PRIYA-LT through the EDR console and finds an established connection from PID 7412 to **203.0.113.45:443**. **tasklist** shows PID 7412 is **wuhelper.exe**. A Run key in the registry, named “WinUpdateHelper”, starts it every time Priya logs on: that is **persistence**, the attacker making sure they survive a reboot.
      `),
      text(`
        ## Accounts and permissions
        - **Least privilege:** each account gets only the access it needs. Priya is a normal user, which is why the attacker’s next move will be to find a more powerful account.
        - **Local vs domain accounts:** a local account exists on one PC; a domain account (TARANG\\priya.n) is managed centrally in **Active Directory** and works across the network.
        - **Service accounts** run software and often have broad rights and old passwords: a prize for attackers.
        - Watch for **new accounts (4720)** and **new members of admin groups (4728, 4732)**, especially outside working hours.
      `),
      spot("Spot the mistakes in a junior analyst’s note", "Two sentences in this ticket note are wrong. Find them.", [
        "PRIYA-LT ran an encoded, hidden PowerShell command at 09:14, started from Invoice_8841.pdf.lnk.",
        ["The file was a PDF, so it could not run code.", "The file was a .lnk shortcut disguised with a double extension, and shortcuts can run commands."],
        "wuhelper.exe runs from C:\\Users\\priya.n\\AppData\\Roaming\\WinUpdate and has a Run key for persistence.",
        ["wuhelper.exe is in AppData, which is where Windows Update keeps its files, so it is probably legitimate.", "Real Windows components live in C:\\Windows\\System32; an “update helper” in a user’s AppData is a classic malware hiding place."],
        "PID 7412 (wuhelper.exe) has an established connection to 203.0.113.45 on port 443.",
      ]),
      quiz("Which place is a common way for malware to start again after every logon?", ["The registry Run key under HKCU\\...\\CurrentVersion\\Run", "The Recycle Bin", "The Downloads folder’s view settings", "The desktop wallpaper setting"], "Run keys, scheduled tasks and new services are the three most common persistence locations to check on Windows."),
    ]),
    lesson("soc-l6", "Linux for security: auth logs, permissions and commands", 30, [
      text(`
        Most of Tarang’s websites and databases run on **Linux**. Linux keeps logins and sudo use in **/var/log/auth.log** (Ubuntu and Debian) or **/var/log/secure** (Red Hat, CentOS, Rocky). On systemd systems, **journalctl** reads the same events.
      `),
      scenario("Case TR-0417 · meanwhile, on the web server", `
        At **11:02** the same morning, the Linux server **web-02** (10.20.1.15), which runs Tarang’s online shop, starts logging failed SSH logins. Is it connected to Priya’s laptop? Look at the log first.
      `),
      code("/var/log/auth.log on web-02 (excerpt)", "text", `
        Apr 17 11:02:14 web-02 sshd[2211]: Failed password for invalid user admin from 198.51.100.23 port 51122 ssh2
        Apr 17 11:02:15 web-02 sshd[2213]: Failed password for invalid user oracle from 198.51.100.23 port 51130 ssh2
        Apr 17 11:02:15 web-02 sshd[2215]: Failed password for root from 198.51.100.23 port 51134 ssh2
        ... 1,846 more failures from 198.51.100.23 in 9 minutes ...
        Apr 17 11:11:40 web-02 sshd[4127]: Failed password for deploy from 198.51.100.23 port 53918 ssh2
        Apr 17 11:11:52 web-02 sshd[4131]: Accepted password for deploy from 198.51.100.23 port 53940 ssh2
        Apr 17 11:12:03 web-02 sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/bin/bash
      `),
      text(`
        **The story in seven lines:** an outside IP guesses user names and passwords (**invalid user** means the name doesn’t exist), switches to the real account **deploy**, gets in at **11:11:52** (“Accepted password”), and eleven seconds later uses **sudo** to become **root**, full control of the server. A failed-login alert alone would have been low priority; **failures followed by a success from the same IP** is a confirmed compromise.

        This is a **second, separate entry point**: a different IP and technique from the phishing on PRIYA-LT. Real incidents are often messy like this, and an analyst who checks for related activity finds them.
      `),
      code("Linux commands for investigation", "bash", `
        grep "Failed password" /var/log/auth.log | wc -l                   count failed logins
        grep "Accepted" /var/log/auth.log                                   every successful login
        grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head
                                                                            top source IPs of failures
        journalctl -u ssh --since "2026-04-17 11:00"                        SSH service events (Ubuntu)
        last -a | head            recent logins          lastb | head       recent failed logins
        who                       who is logged in now
        ps auxf                   all processes as a tree
        ss -tulpn                 listening ports and the programs behind them
        sudo -l                   what this user may run as root
        crontab -l ; ls -la /etc/cron.*                                     scheduled jobs (persistence)
        cat /etc/passwd           all accounts          grep sudo /etc/group  who can use sudo
        find / -perm -4000 -type f 2>/dev/null                              SUID files (privilege escalation)
        sha256sum suspicious_file                                           hash it for VirusTotal
      `),
      text(`
        ## Linux permissions in one minute
        **-rwxr-x---  1 deploy www-data  app.sh** means: the **owner** (deploy) can read, write and execute; the **group** (www-data) can read and execute; **others** can do nothing. As numbers, r = 4, w = 2, x = 1, so this is **750**. **chmod 777** gives everyone everything and is a finding in any audit. A **SUID** program runs with its owner’s rights, so a SUID program owned by root that a user can abuse is a path to root.
      `),
      quiz("Which log line proves the attacker actually got into web-02?", ["Accepted password for deploy from 198.51.100.23", "Failed password for invalid user admin", "Failed password for root", "The number of failed attempts"], "Failures show an attempt. The Accepted line from the same IP that was guessing shows success, which changes the severity completely."),
      quiz("A file shows -rwxrwxrwx. What does that mean?", ["Every user on the system can read, change and run it (777)", "Only root can read it", "It is hidden", "It is encrypted"], "rwx for owner, group and others is 777. On a script that root runs, any user could change it and gain root."),
      sort("Which log would you check first?", "Match each question to the log or command that answers it fastest.", ["Windows Security log", "Linux auth.log", "DNS or proxy logs"], [
        ["Who added an account to the local Administrators group on PRIYA-LT?", 0, "Event 4732 in the Windows Security log."],
        ["Did anyone log in to web-02 over SSH last night?", 1, "Accepted and Failed lines from sshd in auth.log (or journalctl)."],
        ["Which internal PCs looked up cdn-update[.]top?", 2, "DNS logs show every host that asked for the domain, even before they connected."],
        ["Who used sudo on the web server?", 1, "sudo writes each command to auth.log."],
        ["Was a new user created on a Windows server at 3 a.m.?", 0, "Event 4720."],
        ["Which site served the 284 KB download?", 2, "Proxy logs record the URL, size and user agent of web requests."],
      ]),
      iq("How would you investigate a possible SSH brute-force attack on a Linux server?", `
        Count failed logins and group them by source IP and user (grep "Failed password" with sort and uniq). Then check the **key question: was there an Accepted login from any of those IPs?** If yes, it is a compromise: look at what that account did next (sudo lines, bash history, new cron jobs, new users, outbound connections) and escalate. If no, block or rate-limit the IP, confirm SSH allows keys only and not passwords, and check the IP’s reputation. Mention that the same IP hitting other servers changes the scope.
      `),
      points(["Read Windows process trees parent to child: explorer → cmd → PowerShell → malware", "Know 4624, 4625, 4688, 4720, 4732, 4740, 7045 and 1102 by heart", "On Linux, failures followed by a success from the same IP means compromise", "Persistence hides in Run keys, scheduled tasks, services and cron"]),
    ]),
  ]),

  mod("soc-m3", "Chapter 3 · Attacks and the kill chain, mapped to MITRE ATT&CK", [
    lesson("soc-l7", "The attacks you will see most", 25, [
      text(`
        You will see the same handful of attacks again and again. Know how each one shows up in the logs.

        | Attack | How it works | What you see |
        |---|---|---|
        | **Phishing** | An email tricks someone into opening a file, entering a password or paying a fake invoice | Email gateway alerts, users clicking links, new sign-ins from odd places |
        | **Malware** | Malicious software: loaders, info-stealers, remote-access trojans (RATs), ransomware | Odd process trees, files in AppData or Temp, beaconing, antivirus/EDR alerts |
        | **Brute force** | Guessing many passwords for one account | Many 4625s or SSH failures against one user, lockouts (4740) |
        | **Password spraying** | Trying one or two common passwords (like Tarang@2026) against many accounts | Failures spread across many users from one source, slowly, to avoid lockouts |
        | **Credential stuffing** | Trying user name and password pairs leaked from other websites | Many different users, many IPs, some successes, often against VPN or email |
        | **Ransomware** | Encrypts files and demands payment; most groups also steal data first and threaten to leak it (double extortion) | Shadow copies deleted, mass file renames, ransom notes, large uploads before encryption |
      `),
      note("Ransomware is the last step, not the first", "By the time files are being encrypted, the attacker has usually been inside for days: they got in, raised their privileges, moved between machines, stole data and switched off backups. Every earlier step is a chance for the SOC to catch them. That is why L1 analysts matter so much."),
      choices("Brute force, spraying or stuffing?", "Over 30 minutes, one IP tries the password “Welcome@123” once each against 400 different Tarang email accounts. Nine accounts get locked out by other attempts that day. What is it, and what matters most?", [
        ["Password spraying. Check whether any of the 400 accounts logged in successfully, because one common password is often enough", "best", "Spraying aims for the weakest account. The key question is any success, followed by MFA and sign-in review for those users."],
        ["Brute force against one account, so just unlock the accounts", "risky", "Brute force targets one account with many passwords. This is one password across many accounts, and unlocking without checking successes misses the point."],
        ["A user forgot their password", "risky", "One user doesn’t try 400 accounts. Treat it as an attack."],
      ]),
      quiz("Which attack uses user name and password pairs leaked from other websites?", ["Credential stuffing", "Password spraying", "SQL injection", "Port scanning"], "People reuse passwords, so a leak from one website gives attackers working logins elsewhere."),
      quiz("Before encrypting, most ransomware groups now also…", ["Steal data so they can threaten to leak it (double extortion)", "Send the victim a warning", "Install antivirus", "Repair the network"], "Double extortion means good backups alone don’t end the threat. Spotting the theft early is critical."),
    ]),
    lesson("soc-l8", "The kill chain and MITRE ATT&CK: Chapter 3 of the case", 30, [
      text(`
        Two frameworks help you describe an attack in a language every security team shares.

        **The Cyber Kill Chain** (Lockheed Martin) describes an attack as seven stages: **Reconnaissance → Weaponisation → Delivery → Exploitation → Installation → Command and Control → Actions on Objectives.** Break any link, and the attack fails.

        **MITRE ATT&CK** (attack.mitre.org, free) is far more detailed: a public knowledge base of real attacker behaviour, organised as **tactics** (the attacker’s goal at each step, like Persistence) and **techniques** (how they achieve it, each with an ID like **T1059.001 PowerShell**). Its Enterprise matrix has 14 tactics, from Reconnaissance to Impact. SOCs use it to label alerts, to check which techniques they can detect, and to write reports everyone understands.
      `),
      scenario("Case TR-0417 · what happened next (the L2 investigation)", `
        After the first two chapters, L2 picked up the case and found more. This is everything you know so far.

        - **08:58** Phishing email with Invoice_8841.zip reaches priya.n
        - **09:13** Priya opens Invoice_8841.pdf.lnk; hidden, encoded PowerShell runs
        - **09:14** wuhelper.exe downloaded from cdn-update[.]top; Run key added; beaconing every 60 s to 203.0.113.45
        - **10:31** On PRIYA-LT, a tool reads the memory of **lsass.exe**, the Windows process that holds logon credentials
        - **10:47** RDP logon (4624, type 10) from PRIYA-LT to file server **FS-01**, using the account **svc_backup**
        - **11:02–11:12** Separate SSH brute force on web-02 from 198.51.100.23; success as deploy, then sudo to root
        - **13:20** On FS-01, new local user **support_it** created (4720) and added to Administrators (4732)
        - **14:05** 18 GB uploaded from FS-01 to a cloud storage site
        - **14:31** On FS-01: **vssadmin delete shadows /all /quiet**. The EDR blocks it and raises a critical alert.
      `),
      sort("Map the case to the kill chain", "Put each event from case TR-0417 in its kill-chain stage.", ["Delivery", "Installation", "Command and control", "Actions on objectives"], [
        ["Phishing email with Invoice_8841.zip reaches Priya", 0, "Delivery: the weapon reaches the victim."],
        ["Run key added so wuhelper.exe starts at every logon", 1, "Installation: the attacker makes sure they stay."],
        ["HTTPS check-ins to 203.0.113.45 every 60 seconds", 2, "Command and control: the attacker can now send instructions."],
        ["18 GB uploaded from FS-01 to cloud storage", 3, "Actions on objectives: stealing data is the goal."],
        ["vssadmin delete shadows on FS-01", 3, "Preparing to encrypt by destroying the recovery copies: the final objective."],
      ]),
      code("Case TR-0417 mapped to MITRE ATT&CK", "text", `
        Tactic                 Technique (ID)                                   Evidence in the case
        Initial Access         Phishing: Spearphishing Attachment (T1566.001)   Invoice_8841.zip to priya.n
        Execution              User Execution: Malicious File (T1204.002)       Priya opened the .lnk
        Execution              PowerShell (T1059.001)                           powershell -nop -w hidden -enc
        Defense Evasion        Obfuscated Files or Information (T1027)          the -enc encoded command
        Persistence            Registry Run Keys (T1547.001)                    "WinUpdateHelper" Run key
        Command and Control    Web Protocols (T1071.001)                        HTTPS beacon every 60 s
        Credential Access      OS Credential Dumping: LSASS Memory (T1003.001)  lsass.exe memory read at 10:31
        Lateral Movement       Remote Desktop Protocol (T1021.001)              RDP to FS-01 as svc_backup
        Initial Access         Valid Accounts (T1078)                           svc_backup, and deploy on web-02
        Credential Access      Brute Force (T1110)                              1,849 SSH failures on web-02
        Persistence            Create Account: Local Account (T1136.001)        support_it on FS-01
        Exfiltration           Exfiltration to Cloud Storage (T1567.002)        18 GB upload at 14:05
        Impact                 Inhibit System Recovery (T1490)                  vssadmin delete shadows (blocked)
      `),
      tip("Use ATT&CK in interviews", "When you describe an attack, name the tactic and technique: “This is credential dumping from LSASS, T1003.001, under Credential Access.” It shows you speak the language of the job. Never guess an ID, though: if you aren’t sure of the number, name the technique and say you would confirm the ID on attack.mitre.org."),
      text(`
        ## The Pyramid of Pain
        Not all indicators are equal. David Bianco’s **Pyramid of Pain** ranks them by how much it hurts the attacker when you block them: **hash values** (trivial to change) → **IP addresses** → **domain names** → **network and host artefacts** (like the -w hidden -enc pattern) → **tools** → **TTPs** (tactics, techniques and procedures, the hardest for attackers to change). Blocking 203.0.113.45 helps for a day; a detection for “Office user launches hidden encoded PowerShell” keeps working when the attacker changes servers.
      `),
      quiz("Which ATT&CK tactic does reading lsass.exe memory belong to?", ["Credential Access", "Exfiltration", "Initial Access", "Impact"], "LSASS holds logon credentials in memory, so dumping it (T1003.001) is Credential Access. It is how the attacker got svc_backup."),
      quiz("Why is a detection for the behaviour (hidden, encoded PowerShell from a user document) better than blocking one IP?", ["Attackers change IPs and hashes easily, but changing their technique is much harder", "IPs can’t be blocked", "Behaviour detections never produce false alarms", "Blocking IPs is illegal"], "That is the Pyramid of Pain: the higher up you detect, the more the attacker has to change."),
      points(["Know phishing, malware, brute force, spraying, stuffing and ransomware by their log signatures", "The kill chain shows the stages; ATT&CK gives each technique a shared name and ID", "Ransomware is the last step: every earlier step is a chance to catch it", "Detect behaviour, not just IPs and hashes (the Pyramid of Pain)"]),
    ]),
  ]),

  mod("soc-m4", "Chapter 4 · SIEM: hunting the attacker in Splunk and Sentinel", [
    lesson("soc-l9", "Searching logs in Splunk (SPL)", 30, [
      text(`
        A **SIEM** (Security Information and Event Management system) collects logs from every firewall, server, laptop, email gateway and cloud service into one searchable place, and raises alerts when rules match. Splunk and Microsoft Sentinel are two of the most widely used; most job posts name one of them, and the thinking carries over to others such as QRadar or Elastic.

        **Splunk’s search language (SPL)** works like a pipeline: search for events, then pass them through commands with the pipe character **|**.
      `),
      code("SPL you will use every shift", "spl", `
        index=wineventlog EventCode=4625 earliest=-24h
        | stats count by src_ip, user
        | where count > 20
        | sort - count
            failed logons in the last 24 hours, grouped, worst first

        index=wineventlog EventCode=4625 user=svc_backup
        | timechart span=5m count
            failures for one account over time: is there a burst?

        index=wineventlog EventCode=4688 New_Process_Name="*powershell.exe"
            (Process_Command_Line="* -enc*" OR Process_Command_Line="*-w hidden*")
        | table _time host user Process_Command_Line
            hidden or encoded PowerShell anywhere in the company

        index=dns query="*cdn-update.top*"
        | stats earliest(_time) AS first_seen count by src_ip
        | convert ctime(first_seen)
            which hosts looked up the bad domain, and when first

        index=proxy dest_ip=203.0.113.45
        | stats sum(bytes_out) AS uploaded by src_ip
            how much data each host sent to the C2 server
      `),
      warn("Field names change from company to company", "index names and fields such as src_ip, user or Process_Command_Line depend on how each company’s Splunk add-ons are set up. In a new SOC, first run a broad search (index=wineventlog EventCode=4688 | head 5) and look at the field list on the left, then write your real query."),
      scenario("Case TR-0417 · Chapter 4: scoping with the SIEM", `
        L2 asks you: **“Is PRIYA-LT the only infected machine?”** You run the DNS query above and get three hosts: **PRIYA-LT** (first seen 09:14), **ACC-PC-07** (11:48) and **FS-01** (13:05). Then the PowerShell search finds the same encoded command on ACC-PC-07, run by **rahul.k**, another person in Accounts who received the same email.

        In ten minutes, one search turned one infected laptop into **three affected hosts and two compromised users**. That is what a SIEM is for: **scoping**.
      `),
      text(`
        ## From a search to an alert
        In Splunk, save a search as an **alert**: choose a schedule (for example every 5 minutes, looking back 5 minutes), a trigger condition (number of results > 0) and an action (create a ticket, send an email). Add **throttling** so one noisy host doesn’t create 300 tickets.

        **To practise for free:** Splunk’s free trial of Splunk Enterprise runs for 60 days; after that it becomes **Splunk Free**, which is limited to 500 MB of data a day and **does not include alerting**, so build your alerts during the trial. Splunk also publishes its “Boss of the SOC” (BOTS) practice datasets on GitHub, with real-looking attack data to search.
      `),
      quiz("What does this SPL do? index=wineventlog EventCode=4625 | stats count by src_ip | where count > 50", ["Lists source IPs with more than 50 failed logons", "Lists successful logons", "Deletes failed logons", "Shows one event per IP"], "Search for failed logons, count them per source IP, keep only IPs with more than 50."),
      quiz("Why add throttling to an alert?", ["So one repeating event doesn’t flood the queue with duplicate tickets", "To make the search faster", "To hide alerts from L1", "To delete old logs"], "Alert fatigue is a real risk: hundreds of duplicates bury the alerts that matter."),
    ]),
    lesson("soc-l10", "Microsoft Sentinel and KQL", 30, [
      text(`
        **Microsoft Sentinel** is Microsoft’s cloud SIEM, and it uses **KQL** (Kusto Query Language). Many Indian companies run on Microsoft 365 and Azure, so Sentinel and KQL appear in many job posts, and KQL is also used in Microsoft Defender’s advanced hunting.

        KQL also uses a pipe, but each step is a named operator: **where** filters, **summarize** groups, **project** picks columns, **extend** adds a calculated column, **order by** sorts.
      `),
      code("The same hunts in KQL", "kql", `
        SecurityEvent
        | where TimeGenerated > ago(24h) and EventID == 4625
        | summarize Failed = count() by IpAddress, TargetAccount
        | where Failed > 20
        | order by Failed desc
            failed logons, grouped, worst first

        SecurityEvent
        | where EventID == 4625 and TargetAccount has "svc_backup"
        | summarize count() by bin(TimeGenerated, 5m)
        | render timechart
            failures for one account over time

        SecurityEvent
        | where EventID == 4688 and NewProcessName endswith "powershell.exe"
        | where CommandLine has_any ("-enc", "-encodedcommand", "-w hidden")
        | project TimeGenerated, Computer, Account, CommandLine
            hidden or encoded PowerShell

        SecurityEvent
        | where EventID == 4625
        | summarize Users = dcount(TargetAccount), Tries = count() by IpAddress, bin(TimeGenerated, 30m)
        | where Users > 25
            password spraying: one IP, many different accounts

        SigninLogs
        | where ResultType != "0"
        | summarize Failures = count() by UserPrincipalName, IPAddress, Location
            failed Microsoft 365 / Entra ID sign-ins (ResultType "0" means success)
      `),
      text(`
        ## From a query to an alert: analytics rules
        In Sentinel, a scheduled **analytics rule** runs your KQL on a schedule (for example every 5 minutes over the last hour). Each match creates an **alert**, and related alerts are grouped into an **incident** for the analyst. Two settings make rules useful: **entity mapping** (tell Sentinel which column is the account, host and IP, so incidents link together) and the **severity** and **MITRE ATT&CK tactic** you assign, which flow through to the queue.

        **To practise for free:** Microsoft has offered a Sentinel free trial on new workspaces (a set amount of data a day for the first 31 days) and an Azure free account with starting credit; check the current terms before you start, and set a budget alert so you are never surprised by a bill. For KQL alone, Microsoft’s **Azure Data Explorer** has a free public “help” cluster with sample data, and Microsoft Learn’s SC-200 learning paths include free KQL modules.
      `),
      sort("Splunk SPL or Sentinel KQL?", "Which language is each line written in?", ["Splunk SPL", "Sentinel KQL"], [
        ["| stats count by src_ip", 0, "stats … by is SPL."],
        ["| summarize count() by IpAddress", 1, "summarize … by is KQL."],
        ["| where TimeGenerated > ago(1h)", 1, "ago() and TimeGenerated are KQL."],
        ["| timechart span=5m count", 0, "timechart span= is SPL."],
        ["| project TimeGenerated, Computer", 1, "project picks columns in KQL (SPL uses table or fields)."],
        ["earliest=-24h", 0, "earliest= is SPL’s time modifier."],
      ]),
      quiz("Which KQL finds password spraying best?", ["Count distinct target accounts per source IP and keep IPs with many", "Count failures for one account", "List successful sign-ins only", "Sort events by time"], "Spraying is one source against many accounts, so dcount(TargetAccount) by IpAddress is the signal."),
      quiz("In SigninLogs, what does ResultType \"0\" mean?", ["A successful sign-in", "A failed password", "A blocked country", "An MFA prompt"], "ResultType 0 is success; any other value is an error code that explains the failure."),
      iq("What is a SIEM, and how have you used one?", `
        “A SIEM collects logs from across the organisation into one place, correlates them and alerts on suspicious patterns.” Then give **your own lab example**, not a definition: “In my lab I loaded the Boss of the SOC data into Splunk, found a brute-force attack with stats count by src_ip, confirmed a successful logon after the failures, and turned the search into a scheduled alert with throttling.” Mention that you know field names differ between environments and that you check them first.
      `),
      points(["A SIEM collects all logs in one place so you can search, scope and alert", "SPL: search | stats | where | sort. KQL: Table | where | summarize | project", "Use the SIEM to answer “who else?”: scoping turned 1 host into 3", "Alerts need a schedule, a trigger, throttling and mapped entities"]),
    ]),
  ]),
];
