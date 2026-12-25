"use client";

import { useState } from "react";
import { OUTSIDE_INDIA, STATES, stateForPin, type LocationErrors, type LocationFields as Values } from "@/lib/location";

const cls = (bad: boolean) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    bad ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"
  }`;

/**
 * PIN code, city and state on the sign-up forms (field names pin, city, state). A PIN code that belongs to one
 * state fills the State field in, unless the learner already chose one; the form's validation then checks they match.
 */
export default function LocationFields({ values = {}, errors = {} }: { values?: Partial<Values>; errors?: LocationErrors }) {
  const [state, setState] = useState(values.state ?? "");
  const abroad = state === OUTSIDE_INDIA;
  const aria = (n: keyof Values) => ({ "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-error` : n === "pin" ? "pin-hint" : undefined });
  const msg = (n: keyof Values) => errors[n] && <p id={`${n}-error`} className="mt-1.5 text-xs font-medium text-red-600">{errors[n]}</p>;

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-navy-900">Where are you based?</legend>
      <div className="mt-1 grid gap-4 sm:grid-cols-3">
        {!abroad && (
          <div>
            <label htmlFor="pin" className="block text-sm text-slate-700">PIN code</label>
            <input
              id="pin"
              name="pin"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={7}
              placeholder="e.g. 390005"
              defaultValue={values.pin}
              onChange={(e) => {
                const s = stateForPin(e.target.value);
                if (s && !state) setState(s);
              }}
              className={cls(!!errors.pin)}
              {...aria("pin")}
            />
            {msg("pin")}
          </div>
        )}
        <div>
          <label htmlFor="city" className="block text-sm text-slate-700">City or town</label>
          <input id="city" name="city" autoComplete="address-level2" maxLength={60} placeholder="e.g. Vadodara" defaultValue={values.city} className={cls(!!errors.city)} {...aria("city")} />
          {msg("city")}
        </div>
        <div>
          <label htmlFor="state" className="block text-sm text-slate-700">State / UT</label>
          <select id="state" name="state" autoComplete="address-level1" value={state} onChange={(e) => setState(e.target.value)} className={cls(!!errors.state)} {...aria("state")}>
            <option value="" disabled>Select…</option>
            {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {msg("state")}
        </div>
      </div>
      {(abroad || !errors.pin) && <p id="pin-hint" className="mt-1.5 text-xs text-slate-500">{abroad ? "No PIN code needed outside India." : "Your state fills in from the PIN code. We use this only to see which areas our learners come from."}</p>}
    </fieldset>
  );
}
