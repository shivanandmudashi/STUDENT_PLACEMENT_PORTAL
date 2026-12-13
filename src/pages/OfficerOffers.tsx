import { FormEvent, useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { fmt, today } from "../utils";
import { Page, Table, Badge } from "../components/ui";
export function OfficerOffers() {
  const { apps, student, notes, setNotes } = useStore();
  const [, setV] = useState(0);
  const refresh = () => setV((v) => v + 1);
  const appOf = (offerId: number) =>
    apps.find(
      (a) =>
        a.App_id === db.offerLinks.find((l) => l.Offer_ID === offerId)?.App_id,
    );
  const free = apps.filter(
    (a) =>
      a.Status === "Selected" &&
      !db.offerLinks.some((l) => l.App_id === a.App_id),
  );
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const app = apps.find((a) => a.App_id === Number(f.get("app")))!;
    const Offer_ID = Math.max(0, ...db.offers.map((o) => o.Offer_ID)) + 1;
    db.offers.push({
      Offer_ID,
      Offer_LPA: Number(f.get("lpa")),
      Offer_Date: String(f.get("date")),
      Acceptance: "Pending",
    });
    db.offerLinks.push({ Offer_ID, App_id: app.App_id });
    db.saveList("offers");
    db.saveList("offerLinks");
    if (app.USN === student.USN)
      setNotes([
        {
          id: Math.max(0, ...notes.map((n) => n.id)) + 1,
          text: `New offer ${Offer_ID} received`,
          time: today + " 10:00",
          read: false,
        },
        ...notes,
      ]);
    e.currentTarget.reset();
    refresh();
  };
  return (
    <Page title="Officer: offers">
      <form onSubmit={add} className="card flex flex-wrap gap-3">
        <select
          name="app"
          required
          aria-label="Selected application"
          className="input max-w-xs"
        >
          <option value="">Selected applications</option>
          {free.map((a) => (
            <option key={a.App_id} value={a.App_id}>
              App {a.App_id}: {a.USN},{" "}
              {db.getCompany(db.getJob(a.Drive_id).Comp_id).Comp_Name}
            </option>
          ))}
        </select>
        <input
          name="lpa"
          type="number"
          step="0.1"
          min="0.1"
          required
          placeholder="LPA"
          className="input max-w-32"
        />
        <input
          name="date"
          type="date"
          required
          aria-label="Offer date"
          className="input max-w-xs"
        />
        <button className="btn">Create offer</button>
      </form>
      <Table
        head={[
          "Offer ID",
          "Application",
          "USN",
          "Company",
          "LPA",
          "Date",
          "Acceptance",
        ]}
        rows={db.offers.map((o) => {
          const a = appOf(o.Offer_ID);
          return [
            o.Offer_ID,
            a?.App_id ?? "Unlinked",
            a?.USN ?? "",
            a ? db.getCompany(db.getJob(a.Drive_id).Comp_id).Comp_Name : "",
            <input
              key={o.Offer_ID + "-" + o.Offer_LPA}
              aria-label="LPA"
              type="number"
              step="0.1"
              min="0.1"
              className="input w-28"
              defaultValue={o.Offer_LPA}
              onBlur={(e) => {
                const n = Number(e.target.value);
                if (n > 0) {
                  o.Offer_LPA = n;
                  db.saveList("offers");
                  refresh();
                }
              }}
            />,
            fmt(o.Offer_Date),
            <Badge s={o.Acceptance} />,
          ];
        })}
      />
      <p className="text-sm">Students accept or decline their own offers.</p>
    </Page>
  );
}
