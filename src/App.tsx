import { useEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { motion } from "framer-motion";
import * as I from "lucide-react";
import { useStore } from "./store";
import { Login } from "./pages/Login";
import { Dashboard, Notifications } from "./pages/Home";
import { Profile, Settings } from "./pages/Me";
import { Prepare } from "./pages/Prepare";
import { Jobs, Eligibility, Drives } from "./pages/Jobs";
import { Applications, Rounds, Evaluations, Offers } from "./pages/Track";
import { Officer } from "./pages/Officer";
import { OfficerApplications } from "./pages/OfficerApplications";
import { OfficerRounds } from "./pages/OfficerRounds";
import { OfficerOffers } from "./pages/OfficerOffers";
import { OfficerStudents } from "./pages/OfficerStudents";
const nav = [
  ["/", "Dashboard", I.LayoutDashboard, Dashboard],
  ["/profile", "My Profile", I.User, Profile],
  ["/prepare", "Preparation", I.BookOpen, Prepare],
  ["/jobs", "Available Jobs", I.Briefcase, Jobs],
  ["/eligibility", "Eligibility Checker", I.CheckCircle, Eligibility],
  ["/applications", "My Applications", I.FileText, Applications],
  ["/drives", "Placement Drives", I.Calendar, Drives],
  ["/rounds", "Selection Rounds", I.GitBranch, Rounds],
  ["/results", "Evaluation Results", I.ClipboardList, Evaluations],
  ["/offers", "My Offers", I.Gift, Offers],
  ["/notifications", "Notifications", I.Bell, Notifications],
  ["/settings", "Settings", I.Settings, Settings],
  ["/officer", "Companies and Drives", I.Building2, Officer],
  ["/officer-applications", "Applications", I.Users, OfficerApplications],
  ["/officer-rounds", "Rounds and Results", I.ListChecks, OfficerRounds],
  ["/officer-offers", "Offers", I.Gift, OfficerOffers],
  ["/officer-students", "Students", I.GraduationCap, OfficerStudents],
] as const;
export default function App() {
  const { dark, notes, alerts, session, setSession } = useStore();
  const [small, setSmall] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => setMenu(false), [pathname]);
  if (!session)
    return (
      <Routes>
        <Route path="/login" element={<Login role="student" />} />
        <Route path="/officer-login" element={<Login role="officer" />} />
        <Route
          path="*"
          element={
            <Navigate
              to={pathname.startsWith("/officer") ? "/officer-login" : "/login"}
              replace
            />
          }
        />
      </Routes>
    );
  const officer = session.role === "officer";
  const items = nav.filter((n) => n[0].startsWith("/officer") === officer);
  const unread = notes.filter((n) => !n.read).length;
  return (
    <div className="min-h-screen md:flex">
      <header className="side m-3 flex items-center gap-3 rounded-3xl p-4 text-white md:hidden">
        <button aria-label="Open menu" onClick={() => setMenu(!menu)}>
          <I.Menu />
        </button>
        {officer ? "Officer portal" : "Placement portal"}
      </header>
      <aside
        className={`${menu ? "block" : "hidden"} side m-3 shrink-0 self-start rounded-3xl p-3 text-white md:sticky md:top-3 md:block md:max-h-[calc(100vh-1.5rem)] md:overflow-y-auto ${small ? "md:w-16" : "md:w-64"}`}
      >
        <button
          className="mb-3 hidden p-2 md:block"
          aria-label="Collapse sidebar"
          onClick={() => setSmall(!small)}
        >
          <I.PanelLeft />
        </button>
        <p
          className={`mb-2 px-3 text-sm font-semibold opacity-80 ${small ? "md:hidden" : ""}`}
        >
          {officer ? "Placement officer" : "Student"}
        </p>
        {items.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end
            title={label}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-full px-3 py-2 ${isActive ? "bg-white/30 font-semibold" : "hover:bg-white/15"}`
            }
          >
            <Icon size={18} />
            <span className={small ? "md:hidden" : ""}>
              {label}
              {to === "/notifications" &&
                alerts &&
                unread > 0 &&
                ` (${unread})`}
            </span>
          </NavLink>
        ))}
        <button
          className="flex items-center gap-3 p-2"
          title="Logout"
          onClick={() => setSession(null)}
        >
          <I.LogOut size={18} />
          <span className={small ? "md:hidden" : ""}>Logout</span>
        </button>
      </aside>
      <motion.main
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-w-0 flex-1 p-4 md:p-8"
      >
        <Routes>
          {items.map(([to, , , P]) => (
            <Route key={to} path={to} element={<P />} />
          ))}
          <Route
            path="*"
            element={<Navigate to={officer ? "/officer" : "/"} replace />}
          />
        </Routes>
      </motion.main>
    </div>
  );
}
