import { useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { fmt } from "../utils";
import { Page, Badge, Modal, Select, Table } from "../components/ui";
import type { Application, Offer } from "../types";
const company = (id: number) => db.getCompany(db.getJob(id).Comp_id).Comp_Name;
const result = (a: Application, n: number) =>
  db.evaluations.find((e) => e.App_id === a.App_id && e.Round_No === n)
    ?.Result ?? "Pending";
const Timeline = ({ a }: { a: Application }) => (
  <ol className="border-l-2 border-blue-600 pl-4">
    {db.getRounds(a.Drive_id).map((r) => (
      <li key={r.Round_No} className="py-2 text-sm">
        <b>
          Round {r.Round_No}: {r.Round_Type}
        </b>
        <br />
        Drive {r.Drive_id}, {fmt(r.Round_Date)}{" "}
        <Badge s={result(a, r.Round_No)} />
      </li>
    ))}
  </ol>
);
export function Applications() {
  const { mine } = useStore();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("");
  const [desc, setDesc] = useState(true);
  const [open, setOpen] = useState<Application | null>(null);
  const list = mine
    .filter(
      (a) =>
        `${a.App_id} ${company(a.Drive_id)} ${db.getJob(a.Drive_id).Job_Role}`
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (!st || a.Status === st),
    )
    .sort((a, b) => (desc ? -1 : 1) * a.App_Date.localeCompare(b.App_Date));
  return (
    <Page title="My applications">
      <div className="flex flex-wrap gap-2">
        <input
          className="input"
          placeholder="Search applications"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select
          label="All statuses"
          value={st}
          set={setSt}
          options={[
            "Applied",
            "Under Review",
            "Shortlisted",
            "Rejected",
            "Selected",
          ]}
        />
        <button className="btn" onClick={() => setDesc(!desc)}>
          Date: {desc ? "newest" : "oldest"}
        </button>
      </div>
      <Table
        head={["ID", "Date", "Company", "Role", "Status", ""]}
        rows={list.map((a) => [
          a.App_id,
          fmt(a.App_Date),
          company(a.Drive_id),
          db.getJob(a.Drive_id).Job_Role,
          <Badge s={a.Status} />,
          <button className="btn" onClick={() => setOpen(a)}>
            History
          </button>,
        ])}
      />
      {open && (
        <Modal
          title={`Application ${open.App_id}`}
          onClose={() => setOpen(null)}
        >
          <p className="text-sm">
            Applied {fmt(open.App_Date)} to {company(open.Drive_id)}. Current
            status: {open.Status}
          </p>
          <Timeline a={open} />
        </Modal>
      )}
    </Page>
  );
}
export function Rounds() {
  const { mine } = useStore();
  return (
    <Page title="Selection rounds">
      <div className="grid3">
        {mine.map((a) => (
          <div key={a.App_id} className="card">
            <h2 className="font-extrabold">{company(a.Drive_id)}</h2>
            <Timeline a={a} />
          </div>
        ))}
      </div>
    </Page>
  );
}
export function Evaluations() {
  const { mine } = useStore();
  const rows = db.evaluations.filter((e) =>
    mine.some((a) => a.App_id === e.App_id),
  );
  return (
    <Page title="Evaluation results">
      <Table
        head={["Application ID", "Drive ID", "Round", "Result"]}
        rows={rows.map((e) => [
          e.App_id,
          e.Drive_id,
          e.Round_No,
          <Badge s={e.Result} />,
        ])}
      />
      <p className="text-sm">
        For the round-wise timeline, open Selection rounds.
      </p>
    </Page>
  );
}
export function Offers() {
  const { mine } = useStore();
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState<Offer | null>(null);
  const [pick, setPick] = useState<number[]>([]);
  const [, setV] = useState(0);
  const all = db.getOffersFor(mine.map((a) => a.App_id));
  const best = Math.max(0, ...all.map((o) => o.Offer_LPA));
  const where = (o: Offer) => {
    const a = mine.find(
      (x) =>
        x.App_id ===
        db.offerLinks.find((l) => l.Offer_ID === o.Offer_ID)?.App_id,
    );
    return a ? company(a.Drive_id) : "";
  };
  const respond = (o: Offer, Acceptance: Offer["Acceptance"]) => {
    o.Acceptance = Acceptance;
    db.saveList("offers");
    setV((v) => v + 1);
  };
  const actions = (o: Offer) =>
    o.Acceptance === "Pending" && (
      <span className="flex gap-2">
        <button className="btn" onClick={() => respond(o, "Accepted")}>
          Accept
        </button>
        <button className="btn" onClick={() => respond(o, "Declined")}>
          Decline
        </button>
      </span>
    );
  return (
    <Page title="My offers">
      <Select
        label="All offers"
        value={filter}
        set={setFilter}
        options={["Accepted", "Pending", "Declined"]}
      />
      <Table
        head={[
          "Compare",
          "Offer ID",
          "Company",
          "LPA",
          "Date",
          "Acceptance",
          "",
        ]}
        rows={all
          .filter((o) => !filter || o.Acceptance === filter)
          .map((o) => [
            <input
              type="checkbox"
              aria-label={`Compare ${o.Offer_ID}`}
              checked={pick.includes(o.Offer_ID)}
              onChange={() =>
                setPick(
                  pick.includes(o.Offer_ID)
                    ? pick.filter((i) => i !== o.Offer_ID)
                    : [...pick, o.Offer_ID],
                )
              }
            />,
            o.Offer_ID,
            where(o),
            o.Offer_LPA,
            fmt(o.Offer_Date),
            <Badge s={o.Acceptance} />,
            <span className="flex gap-2">
              <button className="btn" onClick={() => setOpen(o)}>
                View
              </button>
              {actions(o)}
            </span>,
          ])}
      />
      {pick.length > 1 && (
        <div className="grid3">
          {all
            .filter((o) => pick.includes(o.Offer_ID))
            .map((o) => (
              <div key={o.Offer_ID} className="card">
                <b>
                  {where(o)}, offer {o.Offer_ID}
                </b>
                <p className="text-2xl">{o.Offer_LPA} LPA</p>
                <p>
                  {o.Offer_LPA === best
                    ? "Highest package"
                    : `${(best - o.Offer_LPA).toFixed(1)} LPA below the highest`}
                </p>
              </div>
            ))}
        </div>
      )}
      {open && (
        <Modal title={`Offer ${open.Offer_ID}`} onClose={() => setOpen(null)}>
          <p>
            {where(open)}: {open.Offer_LPA} LPA, dated {fmt(open.Offer_Date)},{" "}
            {open.Acceptance}
          </p>
          {actions(open)}
        </Modal>
      )}
    </Page>
  );
}
