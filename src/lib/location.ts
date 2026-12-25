import { placeError } from "./validation";

/**
 * Where a learner is based, asked on every sign-up form so we can see which areas our learners come from.
 * City, state and PIN code only: no street address (we don't need one, and many sign-ups are children).
 * Client-safe: shared by the forms (instant feedback) and the server (source of truth).
 */

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir",
  "Ladakh", "Lakshadweep", "Puducherry", "Outside India",
] as const;
export type StateName = (typeof STATES)[number];
export const OUTSIDE_INDIA: StateName = "Outside India";
export const isStateName = (v: string): v is StateName => (STATES as readonly string[]).includes(v);

export type Location = { city: string; state: StateName; /** 6 digits; absent outside India. */ pin?: string };
export type LocationFields = { city: string; state: string; pin: string };
export type LocationErrors = Partial<Record<keyof LocationFields, string>>;

/**
 * India Post PIN codes by their first two digits. Where a postal circle covers more than one state or UT
 * (e.g. 40 is Maharashtra and Goa, 74 is West Bengal and the Andaman and Nicobar Islands), every one of them is
 * listed, so the check only rejects a PIN that can't be in the chosen state. 90–99 are Army Postal Service
 * PIN codes, which are used all over India.
 */
const UP = ["Uttar Pradesh", "Uttarakhand"] as const;
const NORTH_EAST = ["Arunachal Pradesh", "Assam", "Meghalaya", "Manipur", "Mizoram", "Nagaland", "Tripura"] as const;
const PIN_PREFIX: Record<string, readonly StateName[]> = {
  "11": ["Delhi"],
  "12": ["Haryana"],
  "13": ["Haryana", "Punjab", "Chandigarh"],
  "14": ["Punjab", "Chandigarh"],
  "15": ["Punjab"],
  "16": ["Punjab", "Chandigarh", "Haryana", "Himachal Pradesh"],
  "17": ["Himachal Pradesh"],
  "18": ["Jammu and Kashmir"],
  "19": ["Jammu and Kashmir", "Ladakh"],
  "20": UP, "21": UP, "22": UP, "23": UP, "24": UP, "25": UP, "26": UP, "27": UP, "28": UP,
  "30": ["Rajasthan"], "31": ["Rajasthan"], "32": ["Rajasthan"], "33": ["Rajasthan"], "34": ["Rajasthan"],
  "36": ["Gujarat", "Dadra and Nagar Haveli and Daman and Diu"],
  "37": ["Gujarat"],
  "38": ["Gujarat"],
  "39": ["Gujarat", "Dadra and Nagar Haveli and Daman and Diu"],
  "40": ["Maharashtra", "Goa"],
  "41": ["Maharashtra"], "42": ["Maharashtra"], "43": ["Maharashtra"], "44": ["Maharashtra"],
  "45": ["Madhya Pradesh"], "46": ["Madhya Pradesh"], "47": ["Madhya Pradesh"], "48": ["Madhya Pradesh"],
  "49": ["Chhattisgarh"],
  "50": ["Telangana", "Andhra Pradesh"],
  "51": ["Andhra Pradesh", "Telangana"],
  "52": ["Andhra Pradesh"],
  "53": ["Andhra Pradesh", "Puducherry"],
  "56": ["Karnataka"], "57": ["Karnataka"], "58": ["Karnataka"], "59": ["Karnataka"],
  "60": ["Tamil Nadu", "Puducherry"],
  "61": ["Tamil Nadu"], "62": ["Tamil Nadu"], "63": ["Tamil Nadu"], "64": ["Tamil Nadu"],
  "67": ["Kerala", "Puducherry"],
  "68": ["Kerala", "Lakshadweep"],
  "69": ["Kerala"],
  "70": ["West Bengal"], "71": ["West Bengal"], "72": ["West Bengal"],
  "73": ["West Bengal", "Sikkim"],
  "74": ["West Bengal", "Andaman and Nicobar Islands"],
  "75": ["Odisha"], "76": ["Odisha"], "77": ["Odisha"],
  "78": ["Assam"],
  "79": NORTH_EAST,
  "80": ["Bihar"],
  "81": ["Bihar", "Jharkhand"],
  "82": ["Jharkhand", "Bihar"],
  "83": ["Jharkhand"],
  "84": ["Bihar"], "85": ["Bihar"],
};
const ARMY_POSTAL = /^9/;

/** "390 005" → "390005". */
export const normalizePin = (v: string) => v.replace(/[\s-]/g, "");
const PIN_RE = /^[1-9]\d{5}$/;

/** The states a well-formed PIN code can belong to: all of India for Army Postal Service PINs, none if unknown. */
export function statesForPin(pin: string): readonly StateName[] {
  const p = normalizePin(pin);
  if (!PIN_RE.test(p)) return [];
  if (ARMY_POSTAL.test(p)) return STATES.filter((s) => s !== OUTSIDE_INDIA);
  return PIN_PREFIX[p.slice(0, 2)] ?? [];
}

/**
 * For filling in the State field: the state most PIN codes with these first three digits are in, or null where
 * the three digits are genuinely shared (e.g. 396 is both Valsad in Gujarat and Daman). Two-digit groups not
 * listed here go to the first state in PIN_PREFIX, which holds nearly all of their PIN codes.
 */
const AUTOFILL_3: Record<string, StateName | null> = {
  "160": null, "194": "Ladakh", "244": null, "246": "Uttarakhand", "247": null, "248": "Uttarakhand", "249": "Uttarakhand",
  "262": null, "263": "Uttarakhand", "396": null, "403": "Goa", "605": null, "609": null, "737": "Sikkim",
  "744": "Andaman and Nicobar Islands", "790": "Arunachal Pradesh", "791": "Arunachal Pradesh", "792": "Arunachal Pradesh",
  "793": "Meghalaya", "794": "Meghalaya", "795": "Manipur", "796": "Mizoram", "797": "Nagaland", "798": "Nagaland", "799": "Tripura",
};
const AUTOFILL_UNSURE = new Set(["16", "81", "82"]);

/** The state to fill in for a PIN code, or undefined when we can't be sure (the learner then picks it). */
export function stateForPin(pin: string): StateName | undefined {
  const p = normalizePin(pin);
  if (!PIN_RE.test(p) || ARMY_POSTAL.test(p)) return undefined;
  const three = AUTOFILL_3[p.slice(0, 3)];
  if (three !== undefined) return three ?? undefined;
  return AUTOFILL_UNSURE.has(p.slice(0, 2)) ? undefined : PIN_PREFIX[p.slice(0, 2)]?.[0];
}

export function validateLocation(f: LocationFields): LocationErrors {
  const e: LocationErrors = {};
  const cityErr = placeError(f.city, "city or town");
  if (cityErr) e.city = cityErr;
  if (!isStateName(f.state)) e.state = "Select your state or UT.";
  if (f.state === OUTSIDE_INDIA) return e;
  const pin = normalizePin(f.pin);
  if (!pin) e.pin = "Enter your 6-digit PIN code.";
  else if (!/^\d+$/.test(pin)) e.pin = "A PIN code has numbers only, e.g. 390005.";
  else if (pin.length !== 6) e.pin = "A PIN code has 6 digits, e.g. 390005.";
  else if (!PIN_RE.test(pin) || !statesForPin(pin).length) e.pin = "This isn’t a valid Indian PIN code. Please check it.";
  else if (isStateName(f.state) && !statesForPin(pin).includes(f.state)) e.pin = `This PIN code isn’t in ${f.state}. Check the PIN code or the state.`;
  return e;
}

export function readLocation(fd: FormData): LocationFields {
  const s = (k: string) => String(fd.get(k) ?? "");
  return { city: s("city").trim().replace(/\s+/g, " "), state: s("state"), pin: normalizePin(s("pin")) };
}

/** Only call on fields that passed validateLocation. */
export function toLocation(f: LocationFields): Location {
  const state = f.state as StateName;
  return { city: f.city, state, ...(state === OUTSIDE_INDIA ? {} : { pin: normalizePin(f.pin) }) };
}

/** “Vadodara, Gujarat 390005” from the sign-up answer, else the teacher profile’s city and state. */
export function placeOf(u: { location?: Location; profile?: { city: string; state: string } }) {
  if (u.location) return `${u.location.city}, ${u.location.state}${u.location.pin ? ` ${u.location.pin}` : ""}`;
  return u.profile ? `${u.profile.city}, ${u.profile.state}` : undefined;
}
