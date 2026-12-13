// DEMO ONLY. Passwords are not in your schema; the Flask backend will replace this.
import { students, officers } from "./mock";
const demoPasswords = { student: "student123", officer: "officer123" };
export function authenticate(
  role: "student" | "officer",
  id: string,
  password: string,
) {
  if (password !== demoPasswords[role]) return false;
  return role === "student"
    ? id.toUpperCase() === students[0].USN
    : officers.some((o) => String(o.Officer_ID) === id);
}
