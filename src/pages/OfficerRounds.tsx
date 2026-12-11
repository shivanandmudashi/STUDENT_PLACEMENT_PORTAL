import { FormEvent, useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { today } from "../utils";
import { Page, Table } from "../components/ui";
import type { Application, DriveRound, Evaluation } from "../types";
export function OfficerRounds() {
  const { apps, student, notes, setNotes } = useStore();
  const [drive, setDrive] = useState(db.jobOffers[0].Drive_id);
  const [, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const rounds = db.getRounds(drive);
  const saveRound = (r: DriveRound) => {
    db.upsert("driveRounds", r, ["Drive_id", "Round_No"]);
    refresh();
  };
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    saveRound({
      Drive_id: drive,
      Round_No: Math.max(0, ...rounds.map((r) => r.Round_No)) + 1,
      Round_Type: String(f.get("type")),
      Round_Date: String(f.get("date")),
    });
    e.currentTarget.reset();
  };
  const find = (a: Application, n: number) =>
    db.evaluations.find(
      (x) => x.App_id === a.App_id && x.Drive_id === drive && x.Round_No === n,
    )?.Result ?? "Pending";
  const grade = (a: Application, n: number, Result: Evaluation["Result"]) => {
    db.upsert(
      "evaluations",
      { App_id: a.App_id, Drive_id: drive, Round_No: n, Result },
      ["App_id", "Drive_id", "Round_No"],
    );
    if (a.USN === student.USN)
      setNotes([
        {
          id: Math.max(0, ...notes.map((x) => x.id)) + 1,
          text: `Round ${n} result for application ${a.App_id}: ${Result}`,
          time: today + " 10:00",
          read: false,
        },
        ...notes,
      ]);
    refresh();
  };
  return (
    <Page title="Officer: rounds and results">
      <select
        aria-label="Drive"
        className="input max-w-md"
        value={drive}
        onChange={(e) => setDrive(Number(e.target.value))}
      >
        {db.jobOffers.map((j) => (
          <option key={j.Drive_id} value={j.Drive_id}>
            Drive {j.Drive_id}: {db.getCompany(j.Comp_id).Comp_Name},{" "}
            {j.Job_Role}
          </option>
        ))}
      </select>
      <Table
        head={["Round", "Type", "Date"]}
        rows={rounds.map((r) => [
          r.Round_No,
          <input
            key={`t${drive}-${r.Round_No}`}
            aria-label="Round type"
            className="input"
            defaultValue={r.Round_Type}
            onBlur={(e) =>
              e.target.value.trim() &&
              saveRound({ ...r, Round_Type: e.target.value.trim() })
            }
          />,
          <input
            aria-label="Round date"
            type="date"
            className="input"
            value={r.Round_Date}
            onChange={(e) =>
              e.target.value && saveRound({ ...r, Round_Date: e.target.value })
            }
          />,
        ])}
      />
      <form onSubmit={add} className="card flex flex-wrap gap-3">
        <input
          name="type"
          required
          placeholder="Round type"
          className="input max-w-xs"
        />
        <input
          name="date"
          type="date"
          required
          aria-label="Date"
          className="input max-w-xs"
        />
        <button className="btn">Add round</button>
      </form>
      <h2 className="text-2xl font-bold">Results</h2>
      <Table
        head={["App ID", "USN", ...rounds.map((r) => `Round ${r.Round_No}`)]}
        rows={apps
          .filter((a) => a.Drive_id === drive)
          .map((a) => [
            a.App_id,
            a.USN,
            ...rounds.map((r) => (
              <select
                aria-label={`Application ${a.App_id}, round ${r.Round_No}`}
                className="input min-w-32"
                disabled={rounds.some(
                  (p) =>
                    p.Round_No < r.Round_No && find(a, p.Round_No) !== "Passed",
                )}
                value={find(a, r.Round_No)}
                onChange={(e) =>
                  grade(a, r.Round_No, e.target.value as Evaluation["Result"])
                }
              >
                {["Pending", "Passed", "Failed"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            )),
          ])}
      />
    </Page>
  );
}
