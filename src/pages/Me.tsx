import { FormEvent, useState } from "react";
import { useStore } from "../store";
import * as db from "../data/service";
import { Page } from "../components/ui";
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
      </form><Skills/></Page>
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
  const { dark, setDark, alerts, setAlerts } = useStore();
  const [msg, setMsg] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setMsg(
      f.get("new") === f.get("confirm")
        ? "Password form is valid. Nothing is saved until the backend exists."
        : "New passwords do not match.",
    );
  };
  return (
    <Page title="Settings">
      <div className="card space-y-2">
        <label className="block">
          <input
            type="checkbox"
            checked={dark}
            onChange={(e) => setDark(e.target.checked)}
          />{" "}
          Dark theme
        </label>
        <label className="block">
          <input
            type="checkbox"
            checked={alerts}
            onChange={(e) => setAlerts(e.target.checked)}
          />{" "}
          Show unread notification count
        </label>
      </div>
      <form onSubmit={submit} className="card max-w-md space-y-2">
        {["current", "new", "confirm"].map((n) => (
          <input
            key={n}
            name={n}
            type="password"
            required
            minLength={8}
            className="input"
            placeholder={`${n} password`}
          />
        ))}
        <button className="btn">Change password</button>
        <p className="text-sm">{msg}</p>
      </form>
    </Page>
  );
}
