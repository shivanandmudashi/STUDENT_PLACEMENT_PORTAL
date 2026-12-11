import { useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { checkEligibility, today } from "../utils";
import { Page, Table, Select, Badge } from "../components/ui";
import type { Application, Status } from "../types";
const statuses: Status[] = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Rejected",
  "Selected",
];
export function OfficerApplications() {
  const { apps, setApps, student, notes, setNotes } = useStore();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("");
  const person = (usn: string) =>
    usn === student.USN ? student : db.students.find((s) => s.USN === usn)!;
  const company = (a: Application) =>
    db.getCompany(db.getJob(a.Drive_id).Comp_id).Comp_Name;
  const change = (a: Application, Status: Status) => {
    setApps(apps.map((x) => (x.App_id === a.App_id ? { ...x, Status } : x)));
    if (a.USN === student.USN)
      setNotes([
        {
          id: Math.max(0, ...notes.map((n) => n.id)) + 1,
          text: `Application ${a.App_id} is now ${Status}`,
          time: today + " 10:00",
          read: false,
        },
        ...notes,
      ]);
  };
  const list = apps.filter(
    (a) =>
      `${a.USN} ${person(a.USN).Name} ${company(a)}`
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!st || a.Status === st),
  );
  return (
    <Page title="Officer: applications">
      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Search USN, name or company"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div>
          <Select
            label="All statuses"
            value={st}
            set={setSt}
            options={statuses}
          />
        </div>
      </div>
      <Table
        head={[
          "App ID",
          "USN",
          "Name",
          "Company",
          "Role",
          "Eligibility",
          "Status",
          "Change to",
        ]}
        rows={list.map((a) => [
          a.App_id,
          a.USN,
          person(a.USN).Name,
          company(a),
          db.getJob(a.Drive_id).Job_Role,
          <Badge
            s={
              checkEligibility(person(a.USN), db.getJob(a.Drive_id)).eligible
                ? "Eligible"
                : "Not eligible"
            }
          />,
          <Badge s={a.Status} />,
          <select
            aria-label={`Status of application ${a.App_id}`}
            className="input min-w-36"
            value={a.Status}
            onChange={(e) => change(a, e.target.value as Status)}
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>,
        ])}
      />
    </Page>
  );
}
