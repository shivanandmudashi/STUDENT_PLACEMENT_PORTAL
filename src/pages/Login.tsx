import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store";
import {Logo} from '../components/Logo';
import { authenticate } from "../data/auth";
export function Login({ role }: { role: "student" | "officer" }) {
  const { setSession } = useStore();
  const [err, setErr] = useState("");
  const officer = role === "officer";
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const id = String(f.get("id")).trim();
    if (!authenticate(role, id, String(f.get("password")))) {
      setErr(
        officer
          ? "Officer ID or password is incorrect."
          : "USN or password is incorrect.",
      );
      return;
    }
    setSession({ role, id: officer ? id : id.toUpperCase() });
  };
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4">
        <h1 className="bg-gradient-to-r from-[#4588d9] to-[#7c21eb] bg-clip-text pb-1 text-4xl font-extrabold text-transparent">
          {officer ? "Officer sign in" : "Student sign in"}
        </h1>
        <label className="block">
          {officer ? "Officer ID" : "USN"}
          <input
            name="id"
            required
            autoFocus
            className="input mt-1"
            placeholder={officer ? "1" : "2BL24CS001"}
          />
        </label>
        <label className="block">
          Password
          <input
            name="password"
            type="password"
            required
            className="input mt-1"
          />
        </label>
        {err && (
          <p role="alert" className="text-red-600">
            {err}
          </p>
        )}
        <button className="btn w-full">Sign in</button>
        <p className="text-sm">
          Demo:{" "}
          {officer
            ? "Officer ID 1, password officer123"
            : "USN 2BL24CS001, password student123"}
        </p>
        <Link
          className="block text-sm font-semibold text-blue-700 underline"
          to={officer ? "/login" : "/officer-login"}
        >
          {officer
            ? "Student? Sign in here"
            : "Placement officer? Sign in here"}
        </Link>
      </form>
    </div>
  );
}
