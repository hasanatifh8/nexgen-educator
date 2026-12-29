/* eslint-disable @next/next/no-img-element -- rendered to PNG by ImageResponse (Satori), never by the browser */
import { BRAINMAP_MINUTES } from "../brainmap/config";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { qrPath } from "../certificate/design";
import { formatINR } from "../catalog";
import { discountedFee } from "../enrollment";
import type { PosterInput } from "./types";

/**
 * The partner poster, drawn with ImageResponse (Satori + Resvg) as a real PNG. The layout is designed on a
 * 1240 × 1754 canvas (A4 at 150 dpi) and every size is multiplied by `s`, so the same design renders as a small
 * preview or as a 2480 × 3508 print file (A4 at 300 dpi). QR codes are real vector QR codes of the course links.
 */

export const POSTER_BASE = { width: 1240, height: 1754 } as const;
export const A4_RATIO = POSTER_BASE.height / POSTER_BASE.width;

export type PosterCourse = {
  id: string;
  name: string;
  grade?: string;
  level: string;
  certificate?: string;
  blurb: string;
  lessons: number;
  hours: number;
  questions: number;
  price: number;
  platformFee?: number;
  /** Full course URL the QR code opens. */
  link: string;
};

export type PosterRenderData = {
  input: PosterInput;
  courses: PosterCourse[];
  /** Partner logo as a PNG data URL with its width / height ratio. */
  partnerLogo?: { src: string; ratio: number };
  /** e.g. “www.nextgeneducator.in”. */
  site: string;
};

const NAVY = "#0f2a4a";
const ORANGE = "#f97316";
const SLATE = "#475569";
/** Card cover gradients, in poster order. */
const COVERS: [string, string][] = [
  ["#6d28d9", "#d946ef"],
  ["#3730a3", "#0ea5e9"],
  ["#047857", "#06b6d4"],
];

// ── Assets (read once per server instance) ──

const file = (p: string) => readFile(join(process.cwd(), "public", p));
let fonts: Promise<{ name: string; data: ArrayBuffer; weight: 400 | 500 | 600 | 700; style: "normal" }[]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all(
    ([[400, "Regular"], [500, "Medium"], [600, "SemiBold"], [700, "Bold"]] as const).map(async ([weight, name]) => {
      const b = await file(`fonts/poppins/Poppins-${name}.ttf`);
      return { name: "Poppins", data: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, weight, style: "normal" as const };
    }),
  ));
let brandLogo: Promise<string> | undefined;
const loadBrandLogo = () => (brandLogo ??= file("email/logo-on-dark.png").then((b) => `data:image/png;base64,${b.toString("base64")}`));
const BRAND_LOGO_RATIO = 824 / 160;

/** Width / height of a PNG, read from its header. */
export function pngRatio(png: Buffer) {
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  return w > 0 && h > 0 ? w / h : 1;
}

/** A real, scannable QR code as an SVG data URL (dark modules on white, with a quiet zone). */
function qrDataUrl(text: string) {
  const size = 400;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path fill="${NAVY}" d="${qrPath(text, 0, 0, size)}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Cuts text at a word boundary so it never overflows its box. */
const clip = (t: string, max: number) => (t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:—–-]\s*$/, "")}…`);

// ── Icons (24 × 24 line icons, same as the site) ──

const PATHS: Record<string, ReactNode> = {
  book: <><path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5v-2Z" /><path d="M8 7h8M8 11h6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  badge: <><circle cx="12" cy="9" r="6" /><path d="m9 14.5-2 7 5-3 5 3-2-7" /><path d="m9.5 9 1.8 1.8L14.5 7.5" /></>,
  shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />,
  notes: <><path d="M4 5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z" /><path d="M15 3v5h5" /><path d="M8 12h8M8 16h5" /></>,
  phone: <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  sparkles: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
};
const POINT_ICONS = ["bulb", "notes", "shield", "badge"];

function Icon({ name, size, color, width = 1.9 }: { name: string; size: number; color: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </svg>
  );
}

// ── The poster ──

function Poster({ d, s, brand }: { d: PosterRenderData; s: number; brand: string }) {
  const u = (n: number) => Math.round(n * s * 100) / 100;
  const { input: p, courses } = d;
  const n = courses.length;
  const offer = !!p.promoCode && p.percent > 0;
  // Type scale per number of cards, so one wide card or three narrow ones both look balanced.
  const t = n === 1
    ? { title: 38, blurb: 21, stat: 28, statLabel: 15, price: 60, qr: 176, blurbMax: 150, pad: 34 }
    : n === 2
      ? { title: 31, blurb: 19, stat: 27, statLabel: 15, price: 54, qr: 158, blurbMax: 120, pad: 28 }
      : { title: 24, blurb: 15, stat: 21, statLabel: 13, price: 42, qr: 132, blurbMax: 80, pad: 20 };
  const headSize = p.headline.length > 44 ? 70 : p.headline.length > 30 ? 80 : 88;
  const points = p.points.map((x, i) => ({ text: x, icon: POINT_ICONS[i] })).filter((x) => x.text);
  const logoBox = { w: 300, h: 92 };
  const logo = d.partnerLogo;
  const logoSize = logo ? (logo.ratio > logoBox.w / logoBox.h ? { w: logoBox.w, h: logoBox.w / logo.ratio } : { w: logoBox.h * logo.ratio, h: logoBox.h }) : null;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f8fafc", fontFamily: "Poppins", color: NAVY }}>
      {/* Header: NextGen logo, partner logo */}
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", height: u(196), padding: `0 ${u(64)}px`, background: "linear-gradient(120deg, #081a30 0%, #0f2a4a 50%, #0e5a85 100%)" }}>
        {/* No overflow clipping or opacity layers anywhere: each one costs a full-canvas pass when rasterising, which made HD prints crawl. */}
        <div style={{ position: "absolute", left: u(560), top: u(36), display: "flex" }}><Icon name="sparkles" size={u(70)} color="rgba(125,211,252,0.35)" width={1.4} /></div>
        <img src={brand} width={u(400)} height={u(400 / BRAND_LOGO_RATIO)} alt="" />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <div style={{ fontSize: u(15), fontWeight: 600, letterSpacing: u(3), color: "#94a3b8", marginBottom: u(10) }}>{offer ? "SPECIAL OFFER FOR" : "IN PARTNERSHIP WITH"}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minWidth: u(200), maxWidth: u(380), height: u(120), padding: `0 ${u(24)}px`, borderRadius: u(20), background: "#ffffff", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
            {logo && logoSize ? (
              <img src={logo.src} width={u(logoSize.w)} height={u(logoSize.h)} alt="" />
            ) : (
              <div style={{ fontSize: u(p.partnerName.length > 26 ? 22 : 28), fontWeight: 700, color: NAVY, textAlign: "center", lineHeight: 1.15 }}>{p.partnerName}</div>
            )}
          </div>
        </div>
      </div>

      {/* Hero */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: `${u(36)}px ${u(72)}px ${u(30)}px`, background: "linear-gradient(180deg, #ffffff 0%, #eef6fc 100%)" }}>
        <div style={{ display: "flex", padding: `${u(10)}px ${u(30)}px`, borderRadius: 9999, background: ORANGE, color: "#fff", fontSize: u(21), fontWeight: 600, letterSpacing: u(2) }}>{p.eyebrow.toUpperCase()}</div>
        <div style={{ marginTop: u(24), fontSize: u(headSize), fontWeight: 700, lineHeight: 1.08, letterSpacing: u(-1.5), textAlign: "center", maxWidth: u(1090) }}>{p.headline}</div>
        {p.subheadline && <div style={{ marginTop: u(18), fontSize: u(28), color: SLATE, textAlign: "center", maxWidth: u(1000) }}>{p.subheadline}</div>}
      </div>

      {/* Offer ribbon */}
      {offer && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(26), padding: `${u(20)}px ${u(64)}px`, background: "linear-gradient(90deg, #ea580c 0%, #f97316 55%, #fb923c 100%)", color: "#fff" }}>
          <div style={{ fontSize: u(34), fontWeight: 500 }}>Use promo code</div>
          <div style={{ display: "flex", padding: `${u(4)}px ${u(28)}px`, border: `${u(4)}px dashed #ffffff`, borderRadius: u(16), background: "rgba(255,255,255,0.14)", fontSize: u(52), fontWeight: 700, letterSpacing: u(3) }}>{p.promoCode}</div>
          <div style={{ display: "flex", fontSize: u(34), fontWeight: 500 }}>
            <div style={{ display: "flex" }}>and get</div>
            <div style={{ display: "flex", marginLeft: u(10), fontWeight: 700 }}>{`${p.percent}% OFF`}</div>
          </div>
        </div>
      )}

      {/* Course cards */}
      <div style={{ display: "flex", flexGrow: 1, justifyContent: "center", gap: u(30), padding: `${u(32)}px ${u(64)}px ${u(4)}px` }}>
        {courses.map((c, i) => {
          const [from, to] = COVERS[i % COVERS.length];
          const now = offer ? discountedFee(c.price, p.percent) : c.price;
          const stats = [
            { icon: "book", value: c.lessons, label: "lessons" },
            c.hours < 1 ? { icon: "clock", value: BRAINMAP_MINUTES, label: "minutes" } : { icon: "clock", value: c.hours, label: c.hours === 1 ? "hour" : "hours" },
            ...(c.questions ? [{ icon: "check", value: c.questions, label: c.lessons ? "MCQ exam" : "questions" }] : []),
          ].filter((x) => x.value);
          const qr = (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ display: "flex", padding: u(8), borderRadius: u(16), background: "#fff", border: `${u(2)}px solid #e2e8f0` }}>
                <img src={qrDataUrl(c.link)} width={u(t.qr)} height={u(t.qr)} alt="" />
              </div>
              <div style={{ marginTop: u(8), fontSize: u(15), fontWeight: 700, letterSpacing: u(1.5), color: NAVY }}>SCAN TO ENROLL</div>
            </div>
          );
          // Satori lays out fragments unreliably, so the price block is a plain list of rows.
          const priceRows: ReactNode[] =
            c.price === 0
              ? [<div key="free" style={{ display: "flex", fontSize: u(t.price), fontWeight: 700, color: "#047857" }}>Free</div>]
              : [
                  ...(offer ? [<div key="was" style={{ display: "flex", fontSize: u(t.price * 0.46), fontWeight: 500, color: "#94a3b8", textDecoration: "line-through" }}>{formatINR(c.price)}</div>] : []),
                  <div key="now" style={{ display: "flex", alignItems: "flex-end" }}>
                    <div style={{ display: "flex", fontSize: u(t.price), fontWeight: 700, lineHeight: 1, letterSpacing: u(-1) }}>{formatINR(now)}</div>
                    <div style={{ display: "flex", marginLeft: u(8), marginBottom: u(4), fontSize: u(t.price * 0.38), fontWeight: 500, color: SLATE }}>{c.platformFee === undefined ? "+ GST" : `+ ${formatINR(c.platformFee)} fee`}</div>
                  </div>,
                  ...(offer && n < 3
                    ? [
                        <div key="tag" style={{ display: "flex", marginTop: u(12) }}>
                          <div style={{ display: "flex", padding: `${u(5)}px ${u(14)}px`, borderRadius: u(10), background: "#fff7ed", border: `${u(2)}px solid #fdba74`, color: "#c2410c", fontSize: u(15), fontWeight: 700 }}>
                            {`${p.percent}% OFF with ${p.promoCode}`}
                          </div>
                        </div>,
                      ]
                    : []),
                ];
          const price = <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flexGrow: 1, flexShrink: 1, minWidth: 0 }}>{priceRows}</div>;
          return (
            <div key={c.id} style={{ display: "flex", flexDirection: "column", flexBasis: 0, flexGrow: 1, ...(n === 1 ? { maxWidth: u(760) } : {}), borderRadius: u(28), background: "#fff", border: `${u(1.5)}px solid #e2e8f0`, boxShadow: "0 18px 40px rgba(15,42,74,0.12)" }}>
              <div style={{ position: "relative", display: "flex", flexDirection: "column", padding: `${u(24)}px ${u(t.pad)}px`, borderTopLeftRadius: u(26.5), borderTopRightRadius: u(26.5), backgroundImage: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`, color: "#fff" }}>
                <div style={{ position: "absolute", right: 0, bottom: 0, width: u(170), height: u(140), borderTopLeftRadius: u(170), background: "rgba(255,255,255,0.12)" }} />
                {n < 3 && <div style={{ position: "absolute", right: u(22), top: u(18), display: "flex" }}><Icon name="sparkles" size={u(64)} color="rgba(255,255,255,0.4)" width={1.4} /></div>}
                <div style={{ display: "flex", gap: u(10) }}>
                  {c.grade && <div style={{ display: "flex", padding: `${u(5)}px ${u(n === 3 ? 12 : 16)}px`, borderRadius: 9999, background: "#fff", color: NAVY, fontSize: u(n === 3 ? 15 : 18), fontWeight: 600, whiteSpace: "nowrap" }}>{c.grade}</div>}
                  <div style={{ display: "flex", padding: `${u(5)}px ${u(16)}px`, borderRadius: 9999, background: "rgba(255,255,255,0.18)", border: `${u(1.5)}px solid rgba(255,255,255,0.4)`, fontSize: u(n === 3 ? 15 : 18), fontWeight: 600, whiteSpace: "nowrap" }}>{c.level}</div>
                </div>
                {c.certificate && (
                  <div style={{ display: "flex", alignItems: "center", marginTop: u(n === 3 ? 18 : 26), gap: u(14) }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: u(50), height: u(50), borderRadius: u(14), background: "rgba(255,255,255,0.18)", border: `${u(1.5)}px solid rgba(255,255,255,0.4)` }}>
                      <Icon name="badge" size={u(28)} color="#ffffff" />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <div style={{ fontSize: u(13), fontWeight: 600, letterSpacing: u(2.5), color: "rgba(255,255,255,0.8)" }}>CERTIFICATE</div>
                      <div style={{ fontSize: u(n === 3 ? 19 : 22), fontWeight: 600, lineHeight: 1.2 }}>{c.certificate}</div>
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, padding: `${u(24)}px ${u(t.pad)}px ${u(t.pad)}px` }}>
                <div style={{ fontSize: u(t.title), fontWeight: 700, lineHeight: 1.18, letterSpacing: u(-0.3) }}>{c.name}</div>
                <div style={{ marginTop: u(10), fontSize: u(t.blurb), lineHeight: 1.45, color: SLATE }}>{clip(c.blurb, t.blurbMax)}</div>
                <div style={{ display: "flex", marginTop: u(18), padding: `${u(12)}px 0`, borderRadius: u(18), background: "#f8fafc", border: `${u(1.5)}px solid #e2e8f0` }}>
                  {stats.map((x, k) => (
                    <div key={x.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", flexBasis: 0, flexGrow: 1, borderLeft: k ? `${u(1.5)}px solid #e2e8f0` : "none" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: u(6), fontSize: u(t.stat), fontWeight: 700, lineHeight: 1.1 }}>
                        <Icon name={x.icon} size={u(t.stat * 0.7)} color="#0670ab" width={2.2} />
                        {x.value}
                      </div>
                      <div style={{ fontSize: u(t.statLabel), color: "#64748b" }}>{x.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", flexGrow: 1 }} />
                {n === 3 ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: u(12), marginTop: u(14) }}>
                    <div style={{ display: "flex", width: "100%" }}>{price}</div>
                    {qr}
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: u(18), marginTop: u(20) }}>
                    {price}
                    {qr}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Why us */}
      {points.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: `${u(26)}px ${u(64)}px ${u(26)}px` }}>
          <div style={{ fontSize: u(20), fontWeight: 700, letterSpacing: u(3), color: NAVY }}>WHY CHOOSE NEXTGEN EDUCATOR</div>
          <div style={{ display: "flex", width: "100%", marginTop: u(16), gap: u(20) }}>
            {points.map((x) => (
              <div key={x.text} style={{ display: "flex", alignItems: "center", flexBasis: 0, flexGrow: 1, gap: u(12) }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: u(54), height: u(54), borderRadius: u(16), background: "#e0f2fe" }}>
                  <Icon name={x.icon} size={u(28)} color="#0670ab" />
                </div>
                <div style={{ fontSize: u(18), fontWeight: 500, lineHeight: 1.3, color: NAVY }}>{x.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", flexDirection: "column", padding: `${u(22)}px ${u(64)}px ${u(20)}px`, background: "linear-gradient(120deg, #081a30 0%, #0f2a4a 70%, #0b4f74 100%)", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {p.phone ? (
            <div style={{ display: "flex", alignItems: "center", gap: u(14), fontSize: u(30) }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: u(56), height: u(56), borderRadius: 9999, background: ORANGE }}>
                <Icon name="phone" size={u(28)} color="#ffffff" width={2.2} />
              </div>
              <div style={{ display: "flex", fontWeight: 500, color: "#cbd5e1" }}>For queries call</div>
              <div style={{ display: "flex", fontWeight: 700 }}>{p.phone}</div>
            </div>
          ) : <div style={{ display: "flex" }} />}
          <div style={{ display: "flex", alignItems: "center", gap: u(10), fontSize: u(26), fontWeight: 600, color: "#7dd3fc" }}>
            <Icon name="globe" size={u(26)} color="#7dd3fc" />
            {d.site}
          </div>
        </div>
        {p.footerNote && <div style={{ marginTop: u(10), fontSize: u(17), color: "#94a3b8", textAlign: "center", display: "flex", justifyContent: "center" }}>{p.footerNote}</div>}
      </div>
    </div>
  );
}

/** Renders the poster as a PNG `width` pixels wide (A4 proportions). */
export async function renderPoster(d: PosterRenderData, width: number) {
  const s = width / POSTER_BASE.width;
  const [fontList, brand] = await Promise.all([loadFonts(), loadBrandLogo()]);
  return new ImageResponse(<Poster d={d} s={s} brand={brand} />, {
    width: Math.round(width),
    height: Math.round(width * A4_RATIO),
    fonts: fontList,
    headers: { "Cache-Control": "private, no-store" },
  });
}
