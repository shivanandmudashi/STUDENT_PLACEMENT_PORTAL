import { useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { checkEligibility } from "../utils";
import { Page, Table } from "../components/ui";
import type { Student } from "../types";
export function OfficerStudents() {
  const { student, setStudent } = useStore();
  const [q, setQ] = useState("");
  const [, setV] = useState(0);
  const all = db.students.map((s) => (s.USN === student.USN ? student : s));
  const edit = (s: Student, k: "CGPA" | "Backlog", v: string) => {
    const n = Number(v);
    if (v === "" || isNaN(n) || n < 0 || (k === "CGPA" && n > 10)) return;
    if (s.USN === student.USN) setStudent({ ...student, [k]: n });
    else {
      s[k] = n;
      db.saveList("students");
      setV((x) => x + 1);
    }
  };
  const num = (s: Student, k: "CGPA" | "Backlog") => (
    <input
      key={s.USN + k + s[k]}
      aria-label={`${k} of ${s.USN}`}
      type="number"
      step={k === "CGPA" ? 0.1 : 1}
      min={0}
      className="input w-28"
      defaultValue={s[k]}
      onBlur={(e) => edit(s, k, e.target.value)}
    />
  );
  return (
    <Page title="Officer: students">
      <input
        className="input max-w-sm"
        placeholder="Search USN or name"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <Table
        head={[
          "USN",
          "Name",
          "Department",
          "CGPA",
          "Backlog",
          "Eligible drives",
        ]}
        rows={all
          .filter((s) =>
            `${s.USN} ${s.Name}`.toLowerCase().includes(q.toLowerCase()),
          )
          .map((s) => [
            s.USN,
            s.Name,
            db.getDept(s.Dept_id)?.Dept_name,
            num(s, "CGPA"),
            num(s, "Backlog"),
            db.jobOffers.filter((j) => checkEligibility(s, j).eligible).length,
          ])}
      />
    </Page>
  );
}
