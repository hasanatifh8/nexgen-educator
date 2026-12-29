"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ORG } from "@/lib/organization";
import Logo from "./Logo";

const columns = [
  { title: "Platform", links: [["Courses", "/courses"], ["Find my course", "/find-my-course"], ["Free AI prompts", "/prompts"], ["Free AI courses", "/free-ai-learning"], ["How it works", "/teachers#how-it-works"], ["Practice Tests", "/teachers#practice-tests"], ["FAQ", "/teachers#faq"]] },
  { title: "Solutions", links: [["For Teachers", "/teachers"], ["For Students", "/students"], ["BrainMap AI Test", "/brainmap"], ["For Tech Careers", "/engineering"], ["Role-Ready Tracks", "/role-ready"], ["Create Account", "/register"], ["For Institutions", "/teachers#institutions"], ["Verify a Certificate", "/verify"]] },
  { title: "Company", links: [["About Us", "/about"], ["Careers", "/careers"], ["Help & Support", "/support"]] },
];

const noopSubscribe = () => () => {};

export default function Footer() {
  // Static fallback during prerender; real year on the client.
  const year = useSyncExternalStore(noopSubscribe, () => new Date().getFullYear(), () => 2026);

  return (
    <footer className="bg-navy-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Practical professional development, rigorous assessment, and verifiable credentials for the modern educator.
            </p>
            <ul className="mt-5 text-sm">
              <li><a href={`mailto:${ORG.email}`} className="inline-flex min-h-10 items-center break-all transition-colors hover:text-brand">{ORG.email}</a></li>
              <li><a href={`tel:${ORG.phone.e164}`} className="inline-flex min-h-10 items-center transition-colors hover:text-brand">{ORG.phone.label}</a></li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-sm font-semibold text-white">{col.title}</h2>
                <ul className="mt-3 text-sm sm:mt-4 sm:space-y-3">
                  {col.links.map(([label, href]) => (
                    <li key={label}><Link href={href} className="inline-flex min-h-10 items-center transition-colors hover:text-brand sm:min-h-0">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <p className="text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">Accreditation disclaimer:</span> NextGen Educator certificates are
            professional development credentials. They do not replace government-issued teaching licenses or state/national
            certification requirements. Recognition of credentials and continuing education credits varies by institution and
            jurisdiction — please confirm with your school or licensing authority.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">Trademarks:</span> Claude, ChatGPT, Gemini, Copilot, DeepSeek and other product names
            and logos mentioned on this site are trademarks of their respective owners, protected under the Trade Marks Act, 1999 and the
            Copyright Act, 1957. They are used only to identify those products; no affiliation or endorsement is implied.{" "}
            <Link href="/free-ai-learning#trademarks" className="underline hover:text-white">Full notice</Link>.
          </p>
          <div className="mt-6 flex flex-col gap-4 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} NextGen Educator. All rights reserved.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {[["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"], ["Cookies", "/privacy#cookies"], ["Accessibility", "/accessibility"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-10 items-center hover:text-white sm:min-h-0">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
