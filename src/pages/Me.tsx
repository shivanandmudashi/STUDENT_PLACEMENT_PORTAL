import { FormEvent, useState } from "react";
import { useStore } from "../store";
import { Page, Toggle } from "../components/ui";
import * as db from "../data/service";
import { completion } from "./Home";
export function Profile() {
  const { student, setStudent, skills } = useStore();
  const [draft, setDraft] = useState<typeof student | null>(null);
  const save = (e: FormEvent) => {
    e.preventDefault();
    setStudent(draft!);
    setDraft(null);
  };
  const s = draft ?? student;
  return (
    <Page title="My profile">
      <p>Profile {completion(student, skills.length)}% complete</p>
      <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
        {(Object.keys(s) as (keyof typeof s)[]).map((k) => {
          const editable =
            !!draft && ["Name", "Email", "Phone", "DOB"].includes(k);
          return (
            <label key={k} className="text-sm">
              {k}
              <input
                className="input disabled:opacity-60"
                required
                disabled={!editable}
                type={k === "Email" ? "email" : k === "DOB" ? "date" : "text"}
                pattern={k === "Phone" ? "[0-9]{10}" : undefined}
                value={s[k]}
                onChange={(e) => setDraft({ ...s, [k]: e.target.value })}
              />
            </label>
          );
        })}
        <label className="text-sm">
          Department
          <input
            className="input"
            disabled
            value={db.getDept(s.Dept_id).Dept_name}
          />
        </label>
        <div className="flex gap-2 sm:col-span-2">
          {draft ? (
            <>
              <button key="save" className="btn">
                Save changes
              </button>
              <button
                key="cancel"
                type="button"
                className="btn"
                onClick={() => setDraft(null)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              key="edit"
              type="button"
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                setDraft(student);
              }}
            >
              Edit profile
            </button>
          )}
        </div>
      </form>
      <Skills />
    </Page>
  );
}
const category = (s: string) =>
  ["C", "C++", "Python", "Java", "JavaScript"].includes(s)
    ? "Languages"
    : ["HTML", "CSS", "React"].includes(s)
      ? "Web"
      : ["SQL", "Data Structures"].includes(s)
        ? "Core CS"
        : "Other";
export function Skills() {
  const { student, skills, setSkills } = useStore();
  const [name, setName] = useState("");
  const [q, setQ] = useState("");
  const add = (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (v && !skills.some((s) => s.Skill.toLowerCase() === v.toLowerCase()))
      setSkills([...skills, { USN: student.USN, Skill: v }]);
    setName("");
  };
  const shown = skills.filter((s) =>
    s.Skill.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Page title="My skills">
      <form onSubmit={add} className="flex gap-2">
        <input
          className="input"
          required
          placeholder="New skill, e.g. Java"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn">Add skill</button>
      </form>
      <input
        className="input"
        placeholder="Search skills"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="grid3">
        {["Languages", "Web", "Core CS", "Other"].map((c) => (
          <div key={c} className="card">
            <h2 className="font-extrabold">{c}</h2>
            {shown
              .filter((s) => category(s.Skill) === c)
              .map((s) => (
                <p key={s.Skill} className="flex justify-between py-1">
                  {s.Skill}
                  <button
                    className="text-sm text-red-600"
                    onClick={() => setSkills(skills.filter((x) => x !== s))}
                  >
                    Remove
                  </button>
                </p>
              ))}
          </div>
        ))}
      </div>
    </Page>
  );
}
export function Settings() {
  const {
    student,
    skills,
    mine,
    dark,
    setDark,
    alerts,
    setAlerts,
    prefs,
    setPrefs,
  } = useStore();
  const [msg, setMsg] = useState("");
  const [sure, setSure] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setMsg(
      f.get("new") === f.get("confirm")
        ? "Password form is valid. Nothing is saved until the backend exists."
        : "New passwords do not match.",
    );
  };
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ student, skills, applications: mine }, null, 2)],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${student.USN}-data.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Page title="Settings">
      <section className="card divide-y divide-slate-300/50">
        <h2 className="pb-2 text-2xl font-bold">Appearance</h2>
        <Toggle
          label="Dark theme"
          hint="Easier on the eyes at night."
          on={dark}
          set={setDark}
        />
        <Toggle
          label="Solid cards"
          hint="Turns off the frosted glass effect for better readability."
          on={prefs.solid}
          set={(v) => setPrefs({ ...prefs, solid: v })}
        />
        <Toggle
          label="Reduce motion"
          hint="Removes animations and transitions."
          on={prefs.calm}
          set={(v) => setPrefs({ ...prefs, calm: v })}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 py-2">
          <span className="font-semibold">Text size</span>
          <span className="flex gap-2">
            {[
              ["Small", 16],
              ["Default", 18],
              ["Large", 20],
            ].map(([l, n]) => (
              <button
                key={l}
                className="btn"
                aria-pressed={prefs.size === n}
                disabled={prefs.size === n}
                onClick={() => setPrefs({ ...prefs, size: Number(n) })}
              >
                {l}
              </button>
            ))}
          </span>
        </div>
      </section>
      <section className="card">
        <h2 className="pb-2 text-2xl font-bold">Notifications</h2>
        <Toggle
          label="Unread count"
          hint="Show the number of unread notifications in the menu."
          on={alerts}
          set={setAlerts}
        />
      </section>
      <section className="card space-y-3">
        <h2 className="text-2xl font-bold">Your data</h2>
        <p className="text-sm">Everything is saved in this browser only.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={exportData}>
            Export my data
          </button>
          {sure ? (
            <>
              <button
                className="btn"
                onClick={() => {
                  localStorage.clear();
                  location.assign("/");
                }}
              >
                Yes, reset everything
              </button>
              <button className="btn" onClick={() => setSure(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button className="btn" onClick={() => setSure(true)}>
              Reset demo data
            </button>
          )}
        </div>
        {sure && (
          <p role="alert" className="text-sm">
            This clears all saved changes and signs you out.
          </p>
        )}
      </section>
      
    </Page>
  );
}
