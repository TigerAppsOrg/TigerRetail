"use client";
/* SELLER PREFERENCES (seller page): phone and pickup spot, each with a
   "show with profile" switch, and the payment methods you take. Saves through
   the same action as the profile form, then comes back here. */
import { useActionState, useState } from "react";
import { saveProfileAction, type FormState } from "../actions";
import { PayEditor, type PayPick } from "../_components/PayEditor";
import { BuildingSelect, type ProfileDefaults } from "../_components/ProfileForm";

export function SellerPrefs({ defaults, showPhone, showBuilding }: { defaults: ProfileDefaults; showPhone: boolean; showBuilding: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfileAction, undefined);
  const [payments, setPayments] = useState<PayPick[]>(defaults.payments);
  const v = state?.values;
  const e = state?.errors ?? {};
  return (
    // same as ProfileForm: don't let React's post-action reset wipe the pickup spot
    <form action={action} className="prefs" onReset={(e) => e.preventDefault()}>
      <input type="hidden" name="next" value="/me" />
      <input type="hidden" name="visibility" value="1" />
      <div className="prefs-col">
        <div className="field">
          <label htmlFor="sp-phone">Phone number</label>
          <input className="inp" id="sp-phone" name="phone" type="tel" autoComplete="tel" placeholder="609-555-0142" defaultValue={(v?.phone as string) ?? defaults.phone} required />
          {e.phone && <p className="err">{e.phone}</p>}
          <Switch name="showPhone" label="Show with profile" defaultOn={showPhone} />
        </div>
        <div className="field-group">
          <BuildingSelect label="Pickup location" defaultValue={(v?.building as string) ?? defaults.building} error={e.building} />
          <Switch name="showBuilding" label="Show with profile" defaultOn={showBuilding} />
        </div>
        <div className="field">
          <label htmlFor="sp-room">How to find your room (optional, only for a buyer whose offer you accept)</label>
          <input className="inp" id="sp-room" name="roomDirections" placeholder="2nd floor, two lefts out of the stairwell" defaultValue={(v?.roomDirections as string) ?? defaults.roomDirections} />
          {e.roomDirections && <p className="err">{e.roomDirections}</p>}
        </div>
      </div>
      <div className="prefs-col">
        <div className="field">
          <label>Payment methods</label>
          <PayEditor value={payments} onChange={setPayments} />
          {e.payments && <p className="err">{e.payments}</p>}
        </div>
        <button className="btn btn-primary prefs-save" disabled={pending}>
          {pending ? "Saving…" : "Save preferences"}
        </button>
      </div>
    </form>
  );
}

/* the design's pill switch: grey outline off, orange with a dot on */
function Switch({ name, label, defaultOn }: { name: string; label: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <label className={`switch ${on ? "on" : ""}`}>
      <span>{label}</span>
      <input type="checkbox" name={name} checked={on} onChange={(e) => setOn(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}
