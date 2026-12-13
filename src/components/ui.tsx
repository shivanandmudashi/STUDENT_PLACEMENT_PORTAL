import { ReactNode, useEffect } from "react";
export const Page = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="space-y-5">
    <h1 className="bg-gradient-to-r from-[#4588d9] to-[#7c21eb] bg-clip-text pb-1 text-4xl font-extrabold text-transparent">
      {title}
    </h1>
    {children}
  </div>
);
const tone: Record<string, string> = {
  Selected: "green",
  Passed: "green",
  Accepted: "green",
  Eligible: "green",
  Rejected: "red",
  Failed: "red",
  Declined: "red",
  "Not eligible": "red",
  Pending: "amber",
  "Under Review": "amber",
};
const colors: Record<string, string> = {
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  amber: "bg-amber-100 text-amber-800",
  blue: "bg-blue-100 text-blue-800",
};
export const Badge = ({ s }: { s: string }) => (
  <span
    className={`rounded-full px-2 py-1 text-xs font-semibold ${colors[tone[s] ?? "blue"]}`}
  >
    {s}
  </span>
);
export const Table = ({
  head,
  rows,
}: {
  head: string[];
  rows: ReactNode[][];
}) => (
  <div className="card overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} className="p-2">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t dark:border-slate-800">
            {r.map((c, k) => (
              <td key={k} className="p-2">
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {!rows.length && <p className="p-3 text-sm">Nothing to show yet.</p>}
  </div>
);
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-30 grid place-items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal
        className="card max-h-[85vh] w-full max-w-lg space-y-3 overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-extrabold">{title}</h2>
        {children}
        <button className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
export const Select = ({
  value,
  set,
  options,
  label,
}: {
  value: string;
  set: (v: string) => void;
  options: string[];
  label: string;
}) => (
  <select
    aria-label={label}
    className="input"
    value={value}
    onChange={(e) => set(e.target.value)}
  >
    <option value="">{label}</option>
    {options.map((o) => (
      <option key={o}>{o}</option>
    ))}
  </select>
);
export const Toggle = ({
  label,
  hint,
  on,
  set,
}: {
  label: string;
  hint?: string;
  on: boolean;
  set: (v: boolean) => void;
}) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <span>
      <span className="block font-semibold">{label}</span>
      {hint && <span className="block text-sm opacity-80">{hint}</span>}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => set(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? "bg-gradient-to-r from-[#4588d9] to-[#7c21eb]" : "bg-slate-300 dark:bg-slate-600"}`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`}
      />
    </button>
  </div>
);
