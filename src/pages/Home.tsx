import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useStore } from "../store";
import * as db from "../data/service";
import { checkEligibility, fmt, today } from "../utils";
import { Page, Badge } from "../components/ui";
export const completion = (s: object, skills: number) =>
  Math.round(
    ([...Object.values(s), skills || ""].filter((v) => v !== "").length / 9) *
      100,
  );
export function Dashboard() {
  const { student, mine, skills, notes } = useStore();
  const count = (x: string) => mine.filter((a) => a.Status === x).length;
  const done = db.evaluations.filter(
    (e) =>
      mine.some((a) => a.App_id === e.App_id) &&
      db
        .getRounds(e.Drive_id)
        [e.Round_No - 1].Round_Type.includes("Interview") &&
      e.Result !== "Pending",
  ).length;
  const open = db.jobOffers.filter((j) => j.Drive_Date >= today);
  const stats = [
    ["Available jobs", open.length],
    [
      "Eligible jobs",
      open.filter((j) => checkEligibility(student, j).eligible).length,
    ],
    ["Applications submitted", mine.length],
    ["Shortlisted", count("Shortlisted")],
    ["Completed interviews", done],
    ['Offers received',db.getOffersFor(mine.map(a=>a.App_id)).length],
  ];
  const chart = [
    ["Applied", "Applied"],
    ["Shortlisted", "Shortlisted"],
    ["In Progress", "Under Review"],
    ["Selected", "Selected"],
    ["Rejected", "Rejected"],
  ].map(([name, k]) => ({ name, value: count(k) }));
  const list = (title: string, items: string[]) => (
    <div className="card">
      <h2 className="mb-2 font-extrabold">{title}</h2>
      {items.map((t) => (
        <p key={t} className="border-t py-2 text-sm dark:border-slate-800">
          {t}
        </p>
      ))}
    </div>
  );
  const job = (j: (typeof open)[number]) =>
    `${db.getCompany(j.Comp_id).Comp_Name}: ${j.Job_Role}, ${fmt(j.Drive_Date)}`;
  return (
    <Page title={`Welcome back, ${student.Name}!`}>
      <p>
        Your placement journey starts here. Explore opportunities and track your
        progress.
      </p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map(([k, v]) => (
          <div key={k} className="card">
            <b className="text-3xl text-blue-600">{v}</b>
            <p className="text-sm">{k}</p>
          </div>
        ))}
      </div>
      <div className="grid3">
        <div className="card h-72">
          <h2 className="font-extrabold">Application status</h2>
          <ResponsiveContainer height="90%">
            <PieChart>
              <Pie
                data={chart}
                dataKey="value"
                innerRadius={50}
                outerRadius={80}
              >
                {["#4588d9", "#7c21eb", "#f59e0b", "#16a34a", "#dc2626"].map(
                  (c) => (
                    <Cell key={c} fill={c} />
                  ),
                )}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {list(
          "Latest job opportunities",
          [...open].reverse().slice(0, 4).map(job),
        )}
        {list("Upcoming drives", open.slice(0, 4).map(job))}
        <div className="card">
          <h2 className="font-extrabold">Recent application activity</h2>
          {mine
            .slice(-4)
            .reverse()
            .map((a) => (
              <p key={a.App_id} className="flex justify-between py-2 text-sm">
                {db.getCompany(db.getJob(a.Drive_id).Comp_id).Comp_Name}
                <Badge s={a.Status} />
              </p>
            ))}
        </div>
        <div className="card">
          <h2 className="font-extrabold">
            Profile completion: {completion(student, skills.length)}%
          </h2>
          <progress
            className="w-full"
            max={100}
            value={completion(student, skills.length)}
          />
        </div>
        {list(
          "Recent notifications",
          notes.slice(0, 4).map((n) => n.text),
        )}
      </div>
    </Page>
  );
}
export function Notifications() {
  const { notes, setNotes } = useStore();
  return (
    <Page title="Notifications">
      <button
        className="btn"
        onClick={() => setNotes(notes.map((n) => ({ ...n, read: true })))}
      >
        Mark all as read
      </button>
      {notes.map((n) => (
        <div
          key={n.id}
          className={`card flex items-center justify-between gap-3 ${n.read ? "opacity-60" : ""}`}
        >
          <div>
            <b className="text-sm">{n.text}</b>
            <p className="text-xs">
              {n.time}, {n.read ? "Read" : "Unread"}
            </p>
          </div>
          {!n.read && (
            <button
              className="btn"
              onClick={() =>
                setNotes(
                  notes.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                )
              }
            >
              Mark as read
            </button>
          )}
        </div>
      ))}
    </Page>
  );
}
