import { useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { checkEligibility, fmt, today } from "../utils";
import { Page, Badge, Modal, Select, Table } from "../components/ui";
import type { JobOffer } from "../types";
function Report({ j }: { j: JobOffer }) {
  const { student } = useStore();
  const r = checkEligibility(student, j);
  return (
    <div className="space-y-1 text-sm">
      <p>
        {r.cgpa ? "✓" : "✗"} Required CGPA {j.Min_CGPA}, yours {student.CGPA}
        {!r.cgpa && " (too low)"}
      </p>
      <p>
        {r.backlog ? "✓" : "✗"} Maximum backlogs {j.Max_Backlog}, yours{" "}
        {student.Backlog}
        {!r.backlog && " (too many)"}
      </p>
      <Badge s={r.eligible ? "Eligible" : "Not eligible"} />
    </div>
  );
}
function ApplyButton({ j }: { j: JobOffer }) {
  const { student, mine, apply } = useStore();
  const applied = mine.some((a) => a.Drive_id === j.Drive_id);
  return (
    <button
      className="btn"
      disabled={
        applied ||
        j.Drive_Date < today ||
        !checkEligibility(student, j).eligible
      }
      onClick={() => apply(j.Drive_id)}
    >
      {applied ? "Applied" : j.Drive_Date < today ? "Closed" : "Apply"}
    </button>
  );
}
const boards = [
  ["LinkedIn Jobs", "https://www.linkedin.com/jobs/", "linkedin.com"],
  ["Unstop", "https://unstop.com", "unstop.com"],
  ["Naukri", "https://www.naukri.com", "naukri.com"],
  ["Indeed India", "https://in.indeed.com", "indeed.com"],
  ["Internshala", "https://internshala.com", "internshala.com"],
  ["Foundit", "https://www.foundit.in", "foundit.in"],
  ["Glassdoor", "https://www.glassdoor.co.in", "glassdoor.co.in"],
  ["Wellfound", "https://wellfound.com", "wellfound.com"],
];
function Logo({ name, domain }: { name: string; domain: string }) {
  const [bad, setBad] = useState(false);
  return bad ? (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#4588d9] to-[#7c21eb] font-bold text-white">
      {name[0]}
    </span>
  ) : (
    <img
      alt=""
      width={40}
      height={40}
      className="shrink-0 rounded-xl bg-white p-1"
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
      onError={() => setBad(true)}
    />
  );
}
function Boards() {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold">Find more jobs on other platforms</h2>
      <div className="grid3">
        {boards.map(([name, url, domain]) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="card flex items-center gap-4 transition hover:scale-[1.02]"
          >
            <Logo name={name} domain={domain} />
            <span className="font-semibold">{name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
export function Jobs() {
  const { student } = useStore();
  const [q, setQ] = useState("");
  const [ind, setInd] = useState("");
  const [loc, setLoc] = useState("");
  const [only, setOnly] = useState(false);
  const [newest, setNewest] = useState(true);
  const [open, setOpen] = useState<JobOffer | null>(null);
  const list = db.jobOffers
    .filter((j) => {
      const c = db.getCompany(j.Comp_id);
      return (
        `${c.Comp_Name} ${j.Job_Role}`
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (!ind || c.Industry === ind) &&
        (!loc || c.Location === loc) &&
        (!only || checkEligibility(student, j).eligible)
      );
    })
    .sort((a, b) =>
      newest ? b.Drive_id - a.Drive_id : a.Drive_id - b.Drive_id,
    );
  const uniq = (k: "Industry" | "Location") => [
    ...new Set(db.companies.map((c) => c[k])),
  ];
  return (
    <Page title="Available jobs">
      <div className="grid gap-2 sm:grid-cols-5">
        <input
          className="input"
          placeholder="Company or role"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select
          label="All industries"
          value={ind}
          set={setInd}
          options={uniq("Industry")}
        />
        <Select
          label="All locations"
          value={loc}
          set={setLoc}
          options={uniq("Location")}
        />
        <label className="text-sm">
          <input
            type="checkbox"
            checked={only}
            onChange={(e) => setOnly(e.target.checked)}
          />{" "}
          Eligible only
        </label>
        <button className="btn" onClick={() => setNewest(!newest)}>
          {newest ? "Newest first" : "Oldest first"}
        </button>
      </div>
      <div className="grid3">
        {list.map((j) => {
          const c = db.getCompany(j.Comp_id);
          return (
            <div key={j.Drive_id} className="card space-y-2">
              <h2 className="font-extrabold">{j.Job_Role}</h2>
              <p className="text-sm">
                {c.Comp_Name}, {c.Industry}, {c.Location}
                <br />
                {fmt(j.Drive_Date)}. CGPA {j.Min_CGPA}+, backlogs up to{" "}
                {j.Max_Backlog}
              </p>
              <div className="flex gap-2">
                <ApplyButton j={j} />
                <button className="btn" onClick={() => setOpen(j)}>
                  View details
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {!list.length && <p>No jobs match. Clear a filter to see more.</p>}
      {open && (
        <Modal
          title={`${open.Job_Role}, ${db.getCompany(open.Comp_id).Comp_Name}`}
          onClose={() => setOpen(null)}
        >
          <p className="text-sm">
            Drive {open.Drive_id} on {fmt(open.Drive_Date)}. HR:{" "}
            {db.getCompany(open.Comp_id).HR_Email}
          </p>
          <Report j={open} />
        </Modal>
      )}
      
    </Page>
  );
}
export function Eligibility() {
  const [checked, setChecked] = useState<number[]>([]);
  const { student } = useStore();
  return (
    <Page title="Eligibility checker">
      {[true, false].map((ok) => (
        <section key={String(ok)} className="space-y-3">
          <h2 className="font-extrabold">
            {ok ? "Eligible jobs" : "Not eligible jobs"}
          </h2>
          <div className="grid3">
            {db.jobOffers
              .filter((j) => checkEligibility(student, j).eligible === ok)
              .map((j) => (
                <div key={j.Drive_id} className="card space-y-2">
                  <p>
                    <b>{db.getCompany(j.Comp_id).Comp_Name}</b>, {j.Job_Role}
                  </p>
                  {checked.includes(j.Drive_id) ? (
                    <Report j={j} />
                  ) : (
                    <button
                      className="btn"
                      onClick={() => setChecked([...checked, j.Drive_id])}
                    >
                      Check eligibility
                    </button>
                  )}
                </div>
              ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
export function Drives() {
  const { student, mine } = useStore();
  const [tab, setTab] = useState("Upcoming");
  const [open, setOpen] = useState<JobOffer | null>(null);
  const app = (j: JobOffer) => mine.find((a) => a.Drive_id === j.Drive_id);
  const list = db.jobOffers.filter((j) =>
    tab === "Upcoming"
      ? j.Drive_Date >= today
      : tab === "Completed"
        ? j.Drive_Date < today
        : tab === "Registered"
          ? !!app(j)
          : true,
  );
  const months = [
    ...new Set(db.jobOffers.map((j) => j.Drive_Date.slice(0, 7))),
  ];
  return (
    <Page title="Placement drives">
      <div className="flex flex-wrap gap-2">
        {["Upcoming", "Completed", "Registered", "Calendar"].map((t) => (
          <button
            key={t}
            className="btn"
            aria-pressed={t === tab}
            disabled={t === tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Calendar" ? (
        <div className="grid3">
          {months.map((m) => (
            <div key={m} className="card">
              <h2 className="font-extrabold">
                {new Date(m + "-01").toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              {list
                .filter((j) => j.Drive_Date.startsWith(m))
                .map((j) => (
                  <button
                    key={j.Drive_id}
                    className="block py-1 text-left text-sm"
                    onClick={() => setOpen(j)}
                  >
                    {fmt(j.Drive_Date)}: {db.getCompany(j.Comp_id).Comp_Name}
                  </button>
                ))}
            </div>
          ))}
        </div>
      ) : (
        <Table
          head={[
            "Drive ID",
            "Company",
            "Role",
            "Date",
            "Eligibility",
            "Application",
            "",
          ]}
          rows={list.map((j) => [
            j.Drive_id,
            db.getCompany(j.Comp_id).Comp_Name,
            j.Job_Role,
            fmt(j.Drive_Date),
            <Badge
              s={
                checkEligibility(student, j).eligible
                  ? "Eligible"
                  : "Not eligible"
              }
            />,
            app(j)?.Status ?? "Not applied",
            <button className="btn" onClick={() => setOpen(j)}>
              Details
            </button>,
          ])}
        />
      )}
      {open && (
        <Modal
          title={`Drive ${open.Drive_id}: ${open.Job_Role}`}
          onClose={() => setOpen(null)}
        >
          <p>
            {db.getCompany(open.Comp_id).Comp_Name}, {fmt(open.Drive_Date)}
          </p>
          <Report j={open} />
          <ApplyButton j={open} />
        </Modal>
      )}
    </Page>
  );
}
