import type { Course, Program } from "../../catalog";
import { md } from "../kit";
import { SOC_MODULES_PART1 } from "./socModules";
import { SOC_MODULES_PART2 } from "./socModulesOps";
import { HR_PREP, aptitudeSet, questions } from "./shared";

const q = questions("soc");

/**
 * The fourth Role-Ready Track (December 2026): SOC Analyst (cybersecurity), for L1 security operations roles at MSSPs,
 * IT service companies and in-house SOCs. The course follows one fictional intrusion (case TR-0417) end to end.
 * Like the first three, it ships as “Starting soon” with a waitlist until an admin opens it.
 */
export const SOC_PROGRAM: Program = {
  id: "role-ready-soc-analyst",
  title: "Role-Ready: SOC Analyst (Cybersecurity)",
  category: "Role-Ready Tracks",
  level: "Intermediate",
  price: 0,
  description:
    "Get ready for fresher SOC Analyst (L1) hiring: networking, Windows and Linux logs, attacks mapped to MITRE ATT&CK, SIEM searches, alert triage, phishing and malware analysis, incident response and AI in the SOC, with two mock exams and a live mock interview.",
  exam: {
    minutes: 40,
    passPercent: 70,
    questions: [
      q("m2-01", "A firewall log shows one external IP sending SYN packets to 2,000 ports on a server in 20 seconds, with almost no completed handshakes. What is the best description?", ["Reconnaissance: a port scan looking for open services", "A successful login", "Normal web browsing", "Data exfiltration"], "Many SYNs to many ports without completed handshakes is a SYN scan. Check whether the same IP later connects successfully to anything it found open."),
      q("m2-02", "An internal laptop looks up a domain registered three days ago, then makes HTTPS connections to it every 60 seconds, all night, while the user is offline. What is most likely happening?", ["Malware beaconing to a command-and-control server", "Automatic Windows updates", "The user streaming video", "A DNS server fault"], "Regular, machine-like timing to a brand-new domain with no user present is classic C2 beaconing."),
      q("m2-03", "Which Wireshark filter shows the domain names a host requested over HTTPS?", ["tls.handshake.extensions_server_name", "http.request.method == \"GET\"", "tcp.port == 22", "icmp"], "The SNI field in the TLS Client Hello carries the requested domain even though the session is encrypted."),
      q("m2-04", "A proxy log shows a request with User-Agent “WindowsPowerShell/5.1” downloading a 300 KB application/octet-stream file from an unknown domain, from an Accounts PC. What should you conclude?", ["A script, not a person browsing, downloaded a binary: investigate the host as likely compromised", "The user installed a browser update", "It is normal Office behaviour", "The proxy is misconfigured"], "Office users don’t download binaries with PowerShell. Find the process that ran PowerShell and what it started."),
      q("m2-05", "In Windows event 4625, the status code 0xC0000064 appears for 300 different user names from one IP. What does it tell you?", ["Someone is guessing user names that don’t exist (username enumeration or spraying)", "300 users forgot their passwords", "The accounts are locked out", "The logons succeeded"], "0xC0000064 means the user name doesn’t exist; 0xC000006A means the user exists but the password was wrong."),
      q("m2-06", "Event 4688 shows: explorer.exe → cmd.exe /c Invoice.pdf.lnk → powershell.exe -nop -w hidden -enc …. What is the most important finding?", ["A shortcut disguised as a PDF launched hidden, encoded PowerShell: likely malicious execution", "The user opened a normal PDF", "PowerShell was updated", "Explorer crashed"], "A double extension hiding a .lnk, a hidden window and an encoded command together form a strong malicious pattern (T1204.002, T1059.001)."),
      q("m2-07", "A program called svchost_update.exe runs from C:\\Users\\meena\\AppData\\Roaming and starts at every logon from a registry Run key. Why is this suspicious?", ["Real Windows components run from System32, and Run keys are a common malware persistence method", "AppData is always encrypted", "Run keys can’t start programs", "svchost never runs on Windows"], "A Windows-sounding name in a user’s AppData folder plus a Run key is a classic persistence pattern (T1547.001)."),
      q("m2-08", "Which pair of Windows events best shows that an attacker created a new account and gave it admin rights on a server?", ["4720 followed by 4732", "4624 followed by 4634", "4688 followed by 4689", "1102 followed by 4625"], "4720 is a user account created; 4732 is a member added to a local security group such as Administrators."),
      q("m2-09", "auth.log on a Linux server shows 1,500 “Failed password” lines from 198.51.100.23, then “Accepted password for deploy from 198.51.100.23”, then a sudo command to /bin/bash as root. What is the verdict?", ["True positive: a successful brute force followed by privilege escalation to root, so escalate as critical", "False positive: failures are normal", "Low severity, because the IP is external", "Benign, because deploy is a real account"], "Failures followed by success from the same IP is a compromise. The sudo to a root shell makes it critical."),
      q("m2-10", "A file on a Linux server has permissions -rwxrwxrwx and is run by root every night from cron. What is the risk?", ["Any user can change it and have their code run as root", "Nobody can run it", "Only root can read it", "None: 777 is the safest setting"], "World-writable files executed by root are a privilege-escalation path. They should be owned by root and not writable by others."),
      q("m2-11", "One IP tries the password “Summer@2026” once against 500 different email accounts over an hour. Which attack is this?", ["Password spraying", "Brute force against one account", "SQL injection", "A denial-of-service attack"], "Spraying tries a few common passwords across many accounts to avoid lockouts. The key question is whether any attempt succeeded."),
      q("m2-12", "A tool on a user’s laptop reads the memory of lsass.exe. Which MITRE ATT&CK tactic does this belong to?", ["Credential Access (OS Credential Dumping: LSASS Memory, T1003.001)", "Initial Access", "Exfiltration", "Reconnaissance"], "LSASS holds logon credentials in memory; dumping it lets attackers reuse those credentials elsewhere."),
      q("m2-13", "Shortly before ransomware runs, which command is a strong warning sign on a Windows server?", ["vssadmin delete shadows /all /quiet", "ipconfig /all", "ping 8.8.8.8", "dir C:\\"], "Deleting shadow copies prevents easy recovery: ATT&CK T1490, Inhibit System Recovery. It often comes minutes before encryption."),
      q("m2-14", "Why does a detection for “Office user launches hidden encoded PowerShell” outlast blocking the attacker’s IP address?", ["Attackers change IPs easily but find it much harder to change their technique", "IPs can’t be blocked", "Behaviour detections never raise false alarms", "IP blocks only work for one minute"], "That is the Pyramid of Pain: detecting TTPs costs the attacker far more than blocking hashes or IPs."),
      q("m2-15", "Which Splunk search lists source IPs with more than 20 failed Windows logons, highest first?", ["index=wineventlog EventCode=4625 | stats count by src_ip | where count > 20 | sort - count", "index=wineventlog EventCode=4624 | head 20", "index=wineventlog | table src_ip | sort src_ip", "index=wineventlog EventCode=4625 | delete"], "Search failed logons (4625), count per source IP, keep those above 20 and sort descending."),
      q("m2-16", "Which KQL query best detects password spraying in SecurityEvent?", ["where EventID == 4625 | summarize dcount(TargetAccount) by IpAddress | where dcount_TargetAccount > 25", "where EventID == 4624 | take 10", "where EventID == 4688 | project CommandLine", "summarize count() by Computer"], "Spraying is one source against many accounts, so count distinct target accounts per source IP."),
      q("m2-17", "You learn that a malicious domain was contacted by one laptop. What is the most useful next SIEM search?", ["Search DNS and proxy logs for every host that contacted the domain or its IP, with first-seen times", "Delete the laptop’s logs", "Search for the user’s birthday", "Wait for more alerts"], "Scoping comes first: who else is affected? In case TR-0417, this search turned one laptop into three hosts."),
      q("m2-18", "A port-scan alert fires from 10.20.9.5. The asset list shows it is IT’s approved vulnerability scanner, inside its scheduled window. What is the verdict and action?", ["Benign true positive: record the evidence, close, and suggest tuning the rule for the scanner’s window", "True positive: isolate the scanner", "False negative", "Escalate as critical"], "The activity was real but authorised. Document why and reduce future noise without hiding real scans."),
      q("m2-19", "The same malware alert fires on a reception kiosk PC and on the domain controller. How should the severities compare?", ["The domain controller is higher: severity depends on the asset’s importance as well as the alert", "They must be identical", "The kiosk is higher because more people use it", "Neither matters until files are encrypted"], "Severity is impact × likelihood. A compromised domain controller puts every account in the company at risk."),
      q("m2-20", "In an email’s headers, which line shows where the email first entered your organisation’s mail system?", ["The lowest Received line", "The first Received line at the top", "The From line", "The Subject line"], "Each mail server adds its Received line on top, so the oldest hop is at the bottom."),
      q("m2-21", "An invoice email shows From: accounts@tarang-billing[.]in, Reply-To: a free-mail address, SPF fail and DMARC fail. What is the most likely conclusion?", ["Phishing or invoice fraud from a lookalike domain", "A legitimate email with a technical glitch", "Spam that is harmless", "An internal email"], "A lookalike domain, a different Reply-To and failed authentication are classic invoice-fraud and BEC signs."),
      q("m2-22", "You have a suspicious attachment that may contain a client’s confidential data. What is the safest first check?", ["Calculate its SHA-256 and search the hash on VirusTotal, without uploading the file", "Upload it to every public sandbox", "Open it on your work laptop", "Email it to a friend who knows security"], "A hash search reveals known malware without sharing the file. Use the SOC’s private sandbox for anything sensitive."),
      q("m2-23", "During an active ransomware incident, why isolate the server with the EDR rather than switching it off?", ["Isolation stops the spread while keeping memory evidence, which is lost at power-off", "Switching off spreads the ransomware", "Isolation decrypts the files", "Servers can never be switched off"], "Contain first without destroying evidence. Power-off is a fallback when isolation isn’t possible fast enough."),
      q("m2-24", "Under CERT-In’s April 2022 directions, how soon must organisations in India report covered cyber incidents to CERT-In?", ["Within 6 hours of noticing them", "Within 30 days", "Within 1 year", "Only if the media reports it"], "Six hours is the deadline, which is why accurate SOC timelines and fast escalation matter."),
      q("m2-25", "An AI tool labels a reported email “safe internal notice”, but SPF fails and the link points to a domain registered yesterday. What should you do?", ["Treat it as phishing on the evidence, escalate, and report the AI verdict as a possible prompt injection", "Trust the AI, because it read the whole email", "Ask the AI again until it agrees with you", "Delete the email and do nothing else"], "Evidence beats an AI opinion. Hidden text in attacker-controlled content can instruct an AI to mislabel it."),
    ],
  },
  track: {
    role: "SOC Analyst",
    demand:
      "CERT-In tracked 20,41,360 cyber security incidents in India in 2024, up from 15,92,917 in 2023 (Government of India, PIB). Security operations teams are the people who catch and handle them.",
    hiringProcess: [
      "Online test: aptitude and reasoning, plus multiple-choice questions on networking, operating systems and security basics.",
      "Technical interview: ports, protocols and the TCP handshake, common attacks, Windows event IDs and Linux logs, and often a log or alert to analyse while you talk.",
      "Scenario round at some companies: “You see 500 failed logins in five minutes. What do you do?”, testing triage, severity and escalation.",
      "Tools discussion: a SIEM (Splunk or Microsoft Sentinel), EDR, email security and MITRE ATT&CK.",
      "HR interview: self-introduction, why security, and 24×7 rotating shifts, relocation and any service agreement.",
    ],
    practice: {
      minutes: 30,
      passPercent: 60,
      questions: [
        ...aptitudeSet("soc"),
        q("m1-01", "Which port does Remote Desktop Protocol (RDP) use by default?", ["3389", "22", "445", "53"], "RDP is TCP 3389. SSH is 22, SMB is 445 and DNS is 53."),
        q("m1-02", "What are the three steps of the TCP handshake?", ["SYN, SYN-ACK, ACK", "GET, POST, PUT", "HELLO, WAIT, BYE", "ACK, SYN, FIN"], "The client sends SYN, the server replies SYN-ACK, the client confirms with ACK."),
        q("m1-03", "Which Windows event ID records a failed logon?", ["4625", "4624", "4720", "1102"], "4624 is a successful logon, 4720 a new user and 1102 a cleared Security log."),
        q("m1-04", "Which logon type in event 4624 means a Remote Desktop logon?", ["10", "2", "3", "5"], "Type 10 is RemoteInteractive (RDP). Type 2 is at the keyboard, 3 is network, 5 is a service."),
        q("m1-05", "On Ubuntu, which file records SSH logins and sudo use?", ["/var/log/auth.log", "/etc/passwd", "/var/www/html", "/tmp/log.txt"], "auth.log (or /var/log/secure on Red Hat systems) records authentication and sudo events."),
        q("m1-06", "What does SIEM stand for?", ["Security Information and Event Management", "System Internet Encryption Module", "Secure Identity and Email Manager", "Server Intrusion Emergency Mode"], "A SIEM collects logs from across the organisation, lets you search them and raises alerts."),
        q("m1-07", "An alert fires but nothing malicious happened. What is this called?", ["A false positive", "A true positive", "A false negative", "A zero-day"], "A false negative is the opposite and more dangerous: an attack that raised no alert."),
        q("m1-08", "Which framework gives attacker techniques shared names and IDs such as T1059.001?", ["MITRE ATT&CK", "ISO 9001", "Agile", "ITIL"], "MITRE ATT&CK is the public knowledge base of attacker tactics and techniques that SOCs use to label alerts."),
      ],
    },
    interview: {
      minutes: 30,
      format: [
        "Introduce yourself and why security operations (3 min)",
        "Fundamentals: ports, the TCP handshake, OSI layers, Windows event IDs, common attacks (7 min)",
        "A live log alert: you get an alert and its raw events, and triage it aloud (10 min)",
        "Write a five-line incident summary of that alert, and walk through one of your lab write-ups (5 min)",
        "HR round, including shift work, and your questions (5 min)",
      ],
      rubric: [
        { skill: "Networking and OS fundamentals", lookFor: "Knows key ports, the handshake, DNS and HTTP, Windows event IDs and Linux logs without guessing" },
        { skill: "Log analysis and triage", lookFor: "Reads raw events, spots what matters, reaches a verdict with evidence and sets a sensible severity" },
        { skill: "Attack knowledge", lookFor: "Recognises phishing, brute force, credential dumping and ransomware steps; maps them to MITRE ATT&CK" },
        { skill: "Incident communication", lookFor: "Writes a short, exact summary with times, hosts, users, indicators and next steps; escalates clearly" },
        { skill: "HR readiness", lookFor: "Confident introduction, honest answers about shifts, a clear reason for choosing security" },
      ],
      prep: [
        { q: "What happens, step by step, when you open a website in a browser?", hint: "DNS lookup, TCP handshake to port 443, TLS and the certificate, the HTTP request and response, and which logs a SOC sees at each step." },
        { q: "Name five ports and what runs on them.", hint: "22 SSH, 53 DNS, 443 HTTPS, 445 SMB, 3389 RDP, and why attackers care about each." },
        { q: "What is the difference between event IDs 4624 and 4625, and what is a logon type?", hint: "Success vs failure; logon types 2, 3 and 10; the 4625 status codes for a wrong password and a user that doesn’t exist." },
        { q: "You see 500 failed logins in five minutes. What do you do?", hint: "Group by account and source IP, decide brute force or spraying, then the key check: any success afterwards? Then severity and escalation." },
        { q: "Walk me through the cyber kill chain using an example.", hint: "Seven stages, illustrated with case TR-0417: phishing delivery, Run-key installation, C2 beaconing, data theft." },
        { q: "How do you analyse a suspicious email?", hint: "Headers bottom-up, From vs Reply-To vs Return-Path, SPF/DKIM/DMARC, links via urlscan.io, attachment hash on VirusTotal, never click." },
        { q: "What is the difference between a false positive and a false negative? Which is worse?", hint: "Noise vs a missed attack; the false negative, because the attacker continues unseen. Give an example of each." },
        { q: "Write a Splunk or KQL query for failed logons per IP.", hint: "SPL: EventCode=4625 | stats count by src_ip. KQL: EventID == 4625 | summarize count() by IpAddress. Mention checking field names first." },
        { q: "What would you do first if ransomware were spreading on the network?", hint: "Escalate immediately, isolate affected hosts with the EDR (not power-off, unless there is no other way), disable the accounts in use, block the indicators, preserve evidence, record the timeline." },
        { q: "How do you use AI tools in security work safely?", hint: "Explain commands, draft queries and summaries, verify every fact against raw events, mask personal data, watch for prompt injection." },
        ...HR_PREP,
      ],
    },
  },
};

export const SOC_COURSE: Course = {
  id: "role-ready-soc-analyst-track",
  programId: SOC_PROGRAM.id,
  price: 999,
  launch: {},
  title: "Role-Ready Track: SOC Analyst (Cybersecurity)",
  category: "Role-Ready Tracks",
  subject: "computer",
  hours: 10,
  level: "Intermediate",
  instructor: { name: "NextGen Security Faculty", title: "Security operations practitioners" },
  blurb:
    "Prepare for fresher SOC Analyst hiring by investigating one realistic cyber attack from the first packet to the final incident report: networking, Windows and Linux logs, MITRE ATT&CK, Splunk and Sentinel, triage, phishing analysis, incident response and AI in the SOC. Two mock exams and a live mock interview.",
  overview: md(`
    **Most cybersecurity courses teach topics one at a time. This one hands you a case file.**

    On the morning of 17 April, an Accounts executive at Tarang Retail, a fictional company, opens an email about a pending GST invoice. By the afternoon, attackers are on the file server. Across nine chapters, you investigate that one attack the way a SOC analyst would: in the network traffic, in Windows and Linux logs, through MITRE ATT&CK, in Splunk and Microsoft Sentinel, in the alert queue, in the phishing email itself and on the incident bridge call. In the incident-response chapter, **you write the final incident report.**

    **What you get**
    - **The module:** 22 lessons in 10 parts, about 10 hours: networking and Wireshark; Windows event logs and the Linux command line; attacks and the kill chain mapped to MITRE ATT&CK; SIEM searches in Splunk (SPL) and Sentinel (KQL), using their free versions; alert triage and escalation; email header, link and file analysis with VirusTotal and a sandbox; incident response and India’s CERT-In reporting rules; using AI in the SOC and checking its work; and job prep for CompTIA Security+ or Microsoft SC-200.
    - **A portfolio plan:** three lab write-ups to publish on GitHub, with a ready template.
    - **Mock exam 1 (practice):** 20 questions in 30 minutes, like a first-round online test. Every answer is explained.
    - **Mock exam 2 (role assessment):** 25 scenario questions in 40 minutes. Passing it unlocks your live mock interview.
    - **A live mock interview:** 30 minutes on video, including a live log alert to triage aloud and a short written report, with a written scorecard.

    **Who it’s for:** final-year students and graduates in IT, computer science or a related field (BCA, B.Sc IT, B.Tech, MCA), and career switchers who are comfortable with computers and ready to learn the command line.

    *This track prepares you for tests and interviews. It is not a certification, and it does not promise a job, an interview call or a salary. Every company, person, domain and IP address in the case is invented for training.*
  `),
  outcomes: [
    "Read network traffic in Wireshark and spot scans, lookalike domains and beaconing",
    "Investigate Windows event logs and Linux auth logs, and read a process tree",
    "Map an attack to the kill chain and MITRE ATT&CK techniques",
    "Search logs and build alerts in Splunk (SPL) and Microsoft Sentinel (KQL)",
    "Triage alerts into true and false positives, set severity and escalate with evidence",
    "Analyse phishing emails, links and files safely, then contain an incident and write the report",
    "Use AI to speed up SOC work while checking its output and guarding against prompt injection",
  ],
  modules: [...SOC_MODULES_PART1, ...SOC_MODULES_PART2],
};
