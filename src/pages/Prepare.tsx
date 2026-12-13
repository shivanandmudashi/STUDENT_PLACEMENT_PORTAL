import { FormEvent, useState } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { Page, Select } from "../components/ui";
interface Res {
  id: string;
  title: string;
  url?: string;
  category: string;
  note: string;
  custom?: boolean;
}
interface Saved {
  custom: Res[];
  done: string[];
}
const categories = [
  "Coding practice",
  "Aptitude",
  "Core CS",
  "Interview",
  "Other",
];
const base: Res[] = [
  {
    id: "leetcode",
    title: "LeetCode",
    url: "https://leetcode.com",
    category: "Coding practice",
    note: "Data structures and algorithm problems with company-wise lists.",
  },
  {
    id: "hackerrank",
    title: "HackerRank",
    url: "https://www.hackerrank.com",
    category: "Coding practice",
    note: "Problem solving, SQL practice and skill certificates.",
  },
  {
    id: "gfg",
    title: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org",
    category: "Coding practice",
    note: "Concept tutorials, interview experiences and practice problems.",
  },
  {
    id: "indiabix",
    title: "IndiaBIX",
    url: "https://www.indiabix.com",
    category: "Aptitude",
    note: "Online aptitude, reasoning and verbal practice.",
  },
  {
    id: "prepinsta",
    title: "PrepInsta",
    url: "https://prepinsta.com",
    category: "Aptitude",
    note: "Free aptitude topics and company-wise placement patterns. Some courses are paid.",
  },
  {
    id: "naukri",
    title: "Naukri Campus Aptitude Test",
    url: "https://www.naukri.com/campus/career-guidance/online-aptitude-test",
    category: "Aptitude",
    note: "Free online aptitude tests that mimic placement exams.",
  },
  {
    id: "khan",
    title: "Khan Academy Maths",
    url: "https://www.khanacademy.org",
    category: "Aptitude",
    note: "Free lessons to revise the basics: percentages, ratios, algebra and probability.",
  },
  {
    id: "tih",
    title: "Tech Interview Handbook",
    url: "https://techinterviewhandbook.org",
    category: "Interview",
    note: "Free guide covering resume tips, coding interviews, behavioural questions and offers.",
  },
  {
    id: "interviewbit",
    title: "InterviewBit",
    url: "https://www.interviewbit.com",
    category: "Interview",
    note: "Topic-wise interview questions and practice problems.",
  },
  {
    id: "pramp",
    title: "Pramp",
    url: "https://www.pramp.com",
    category: "Interview",
    note: "Free live mock interviews with peers. Check the site for current availability.",
  },
  {
    id: "fcc-interview",
    title: "freeCodeCamp: coding interview prep",
    url: "https://www.freecodecamp.org/news/coding-interview-preparation/",
    category: "Interview",
    note: "Free article listing the best resources for coding interview preparation.",
  }
];
const load = (): Saved => {
  try {
    return (
      JSON.parse(localStorage.getItem("prep")!) ?? { custom: [], done: [] }
    );
  } catch {
    return { custom: [], done: [] };
  }
};
export function Prepare() {
  const [s, setS] = useState<Saved>(load);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const update = (n: Saved) => {
    setS(n);
    localStorage.setItem("prep", JSON.stringify(n));
  };
  const all = [...base, ...s.custom];
  const shown = all.filter(
    (r) =>
      (!cat || r.category === cat) &&
      `${r.title} ${r.note}`.toLowerCase().includes(q.toLowerCase()),
  );
  const doneCount = all.filter((r) => s.done.includes(r.id)).length;
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const url = String(f.get("url")).trim();
    try {
      if (!/^https?:$/.test(new URL(url).protocol)) throw new Error("bad");
    } catch {
      setErr("Enter a full link starting with https://");
      return;
    }
    update({
      ...s,
      custom: [
        ...s.custom,
        {
          id: "c" + Date.now(),
          title: String(f.get("title")).trim(),
          url,
          category: String(f.get("category")),
          note: String(f.get("note")).trim(),
          custom: true,
        },
      ],
    });
    setErr("");
    e.currentTarget.reset();
  };
  const toggle = (id: string) =>
    update({
      ...s,
      done: s.done.includes(id)
        ? s.done.filter((d) => d !== id)
        : [...s.done, id],
    });
  return (
    <Page title="Preparation">
      <div className="card">
        <p className="font-semibold">
          {doneCount} of {all.length} resources completed
        </p>
        <progress className="w-full" max={all.length} value={doneCount} />
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Search resources"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div>
          <Select
            label="All categories"
            value={cat}
            set={setCat}
            options={categories}
          />
        </div>
      </div>
      <div className="grid3">
        {shown.map((r) => (
          <div key={r.id} className="card space-y-3">
            <div>
              <span className="text-sm font-semibold text-blue-700">
                {r.category}
              </span>
              <h2 className="text-xl font-extrabold">{r.title}</h2>
            </div>
            <p>{r.note}</p>
            <label className="block text-sm">
              <input
                type="checkbox"
                checked={s.done.includes(r.id)}
                onChange={() => toggle(r.id)}
              />{" "}
              Mark as done
            </label>
            <div className="flex gap-2">
              {r.url && (
                <a
                  className="btn inline-flex items-center gap-2"
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open <ExternalLink size={16} />
                </a>
              )}
              {r.custom && (
                <button
                  className="btn inline-flex items-center gap-2"
                  onClick={() =>
                    update({
                      custom: s.custom.filter((c) => c.id !== r.id),
                      done: s.done.filter((d) => d !== r.id),
                    })
                  }
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {!shown.length && <p>No resources match. Clear a filter to see more.</p>}
      <form onSubmit={add} className="card grid gap-3 sm:grid-cols-2">
        <h2 className="text-xl font-extrabold sm:col-span-2">
          Add your own resource
        </h2>
        <input name="title" required placeholder="Title" className="input" />
        <input
          name="url"
          required
          placeholder="https://..."
          className="input"
        />
        <select name="category" aria-label="Category" className="input">
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          name="note"
          required
          placeholder="Short note"
          className="input"
        />
        <div className="sm:col-span-2">
          <button className="btn">Add resource</button>
          {err && (
            <span role="alert" className="ml-3 text-red-600">
              {err}
            </span>
          )}
        </div>
      </form>
    </Page>
  );
}
