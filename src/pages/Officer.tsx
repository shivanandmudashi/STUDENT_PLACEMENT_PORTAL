import { FormEvent, useState } from "react";
import * as db from "../data/service";
import { Page, Table } from "../components/ui";
const fields = {
  companies: ["Comp_Name", "Industry", "Location", "HR_Email"],
  jobOffers: ["Comp_id", "Job_Role", "Drive_Date", "Min_CGPA", "Max_Backlog"],
};
const numeric = ["Comp_id", "Min_CGPA", "Max_Backlog"];
export function Officer() {
  const [tab, setTab] = useState<"companies" | "jobOffers">("companies");
  const [draft, setDraft] = useState<Record<string, any> | null>(null);
  const id = tab === "companies" ? "Comp_id" : "Drive_id";
  const cols =
    tab === "companies" ? [id, ...fields[tab]] : ["Drive_id", ...fields[tab]];
  const set = (k: string, v: string) => setDraft({ ...draft, [k]: v });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const row = { ...draft };
    numeric.forEach((k) => {
      if (k in row) row[k] = Number(row[k]);
    });
    db.save(tab, row);
    setDraft(null);
  };
  return (
    <Page title="Officer: companies and drives">
      <div className="flex flex-wrap gap-2">
        {(["companies", "jobOffers"] as const).map((t) => (
          <button
            key={t}
            className="btn"
            disabled={t === tab}
            onClick={() => {
              setTab(t);
              setDraft(null);
            }}
          >
            {t === "companies" ? "Companies" : "Job offers"}
          </button>
        ))}
        <button className="btn" onClick={() => setDraft({})}>
          {tab === "companies" ? "Add company" : "Add job offer"}
        </button>
      </div>
      {draft && (
        <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-2">
          {fields[tab].map((k) => (
            <label key={k}>
              {k === "Comp_id" ? "Company" : k}
              {k === "Comp_id" ? (
                <select
                  className="input"
                  required
                  value={draft[k] ?? ""}
                  onChange={(e) => set(k, e.target.value)}
                >
                  <option value="">Choose a company</option>
                  {db.companies.map((c) => (
                    <option key={c.Comp_id} value={c.Comp_id}>
                      {c.Comp_Name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="input"
                  required
                  value={draft[k] ?? ""}
                  onChange={(e) => set(k, e.target.value)}
                  type={
                    numeric.includes(k)
                      ? "number"
                      : k === "HR_Email"
                        ? "email"
                        : k === "Drive_Date"
                          ? "date"
                          : "text"
                  }
                  min={0}
                  max={k === "Min_CGPA" ? 10 : undefined}
                  step={k === "Min_CGPA" ? 0.1 : 1}
                />
              )}
            </label>
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn">Save</button>
            <button
              type="button"
              className="btn"
              onClick={() => setDraft(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <Table
        head={[...cols, ""]}
        rows={(db[tab] as any[]).map((r) => [
          ...cols.map((c) =>
            c === "Comp_id" && tab === "jobOffers"
              ? db.getCompany(r.Comp_id).Comp_Name
              : r[c],
          ),
          <button className="btn" onClick={() => setDraft(r)}>
            Edit
          </button>,
        ])}
      />
    </Page>
  );
}
