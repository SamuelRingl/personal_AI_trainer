import { useEffect, useRef } from "react";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  Footprints,
  House,
  MessageSquare,
  Settings2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router";
import { useTraining } from "./lib/store";
import { dateKey, addDays } from "./lib/training";
import { Today } from "./pages/Today";
import { PlanPage } from "./pages/Plan";
import { RunLog } from "./pages/RunLog";
import { Strength, StrengthLog } from "./pages/Strength";
import { History } from "./pages/History";
import { ProfilePage } from "./pages/Profile";
import { CoachPanel } from "./components/CoachPanel";
import { Busy, ErrorMessage } from "./components/ui";
const nav = [
  { to: "/", label: "Heute", icon: House },
  { to: "/plan", label: "Wochenplan", icon: CalendarDays },
  { to: "/kraft", label: "Kraft", icon: Dumbbell },
  { to: "/coach", label: "Coach", icon: MessageSquare },
  { to: "/verlauf", label: "Verlauf", icon: Activity },
];
function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Schrittweise – Startseite">
      <span className="brand-icon">
        <Footprints size={22} strokeWidth={2} />
      </span>
      <span>
        schrittweise<span className="brand-stop">.</span>
        <small>Dein Trainingscoach</small>
      </span>
    </Link>
  );
}
export default function App() {
  const {
      connection,
      snapshot,
      loading,
      error,
      reload,
      connect,
      notice,
      setNotice,
    } = useTraining(),
    location = useLocation(),
    main = useRef<HTMLElement>(null);
  const focusMode = location.pathname === "/kraft/eintragen";
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus();
    document.title = `${nav.find((n) => n.to === location.pathname)?.label ?? "Training"} · Schrittweise`;
  }, [location.pathname]);
  if (!connection)
    return (
      <div className="welcome-shell">
        <header>
          <Brand />
          <span className="small muted">
            Lokal. Verständlich. In deinem Tempo.
          </span>
        </header>
        <main>
          <ProfilePage onboarding />
        </main>
        <footer>Schrittweise · Personal AI Trainer · Projektdemo</footer>
      </div>
    );
  return (
    <div className={`app-shell ${focusMode ? "focus-mode" : ""}`}>
      <a className="skip-link" href="#content">
        Zum Inhalt springen
      </a>
      <aside className="sidebar">
        <Brand />
        <p className="nav-caption">Dein Training</p>
        <nav aria-label="Hauptnavigation">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"}>
              <Icon size={20} />
              {label}
              <ChevronRight className="nav-chevron" size={15} />
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-note">
            <ShieldCheck size={18} />
            <span>
              {connection.mode === "demo"
                ? "Demo in deinem Browser"
                : "Lokales Backend"}
              <small>
                {connection.mode === "demo"
                  ? "Mit Beispieldaten"
                  : "Keine öffentliche Anmeldung"}
              </small>
            </span>
          </div>
          <NavLink className="profile-link" to="/profil">
            <span className="avatar">
              {snapshot?.profile.name.slice(0, 1).toUpperCase() ?? "P"}
            </span>
            <span className="grow">
              {snapshot?.profile.name ?? "Profil"}
              <small>Profil & Einstellungen</small>
            </span>
            <Settings2 size={17} />
          </NavLink>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <Brand />
          </div>
          <p className="desktop-crumb">
            Dein Raum für gutes Training <span>/</span>{" "}
            <strong>
              {nav.find((n) => n.to === location.pathname)?.label ??
                "Dein Training"}
            </strong>
          </p>
          <Link className="profile-top" to="/profil" aria-label="Profil öffnen">
            <span className="status-dot" />
            <span>
              {connection.mode === "demo" ? "Demo-Modus" : "Backend-Modus"}
            </span>
            <span className="avatar small-avatar">
              {snapshot?.profile.name.slice(0, 1).toUpperCase() ?? "P"}
            </span>
          </Link>
        </header>
        <div
          className={`mode-banner ${connection.mode === "demo" ? "demo" : ""}`}
        >
          <span>
            {connection.mode === "demo"
              ? "Du erkundest Beispieldaten. Änderungen bleiben in diesem Browser."
              : "Lokale Projektdemo · Trainingsregeln sind keine medizinische Bewertung."}
          </span>
          <Link to="/profil">
            {connection.mode === "demo"
              ? "Zum Backend wechseln"
              : "Profil ansehen"}
            <ChevronRight size={14} />
          </Link>
        </div>
        <div
          className={`content-grid ${location.pathname === "/coach" ? "coach-page" : ""}`}
        >
          <main id="content" ref={main} tabIndex={-1}>
            {snapshot &&
              snapshot.runs.some(
                (run) =>
                  run.date >= addDays(dateKey(), -6) &&
                  run.pain_locations.length > 0,
              ) && (
                <p className="alert" role="status">
                  Schmerzen in den letzten sieben Tagen gemeldet. Die Demo
                  erteilt keine Trainingsfreigabe. Prüfe deinen Wochenplan nach
                  neuen Einträgen.
                </p>
              )}
            {notice && (
              <div className="alert positive dismissible" role="status">
                {notice}
                <button
                  className="icon-button"
                  aria-label="Hinweis schließen"
                  onClick={() => setNotice("")}
                >
                  <X size={17} />
                </button>
              </div>
            )}
            {loading ? (
              <div className="loading-screen">
                <Busy text="Dein Training wird geladen …" />
              </div>
            ) : error ? (
              <div className="page-stack">
                <h1>Verbindung unterbrochen.</h1>
                <ErrorMessage error={error} />
                <button className="button primary" onClick={() => reload()}>
                  Erneut versuchen
                </button>
                <button
                  className="button secondary"
                  onClick={() => connect(null)}
                >
                  Zur Modusauswahl
                </button>
              </div>
            ) : snapshot ? (
              <Routes>
                <Route path="/" element={<Today />} />
                <Route path="/plan" element={<PlanPage />} />
                <Route path="/log" element={<RunLog />} />
                <Route path="/kraft" element={<Strength />} />
                <Route path="/kraft/eintragen" element={<StrengthLog />} />
                <Route
                  path="/coach"
                  element={
                    <div className="full-coach">
                      <CoachPanel full />
                    </div>
                  }
                />
                <Route path="/verlauf" element={<History />} />
                <Route path="/profil" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            ) : null}
          </main>
          {snapshot && location.pathname !== "/coach" && !focusMode && (
            <aside className="coach-rail">
              <CoachPanel />
              <div className="rail-note">
                <span className="eyebrow">Gut zu wissen</span>
                <p>
                  Dein Feedback verändert den Plan.
                  <br />
                  Nicht umgekehrt.
                </p>
                <Link to="/log" className="text-link">
                  Lauf eintragen
                  <ChevronRight size={15} />
                </Link>
              </div>
            </aside>
          )}
        </div>
        <footer className="workspace-footer">
          <span>Schrittweise. In deinem Tempo.</span>
          <Link to="/profil">Daten & Einstellungen</Link>
        </footer>
      </div>
      {!focusMode && (
        <nav className="bottom-nav" aria-label="Mobile Hauptnavigation">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"}>
              <Icon size={21} />
              <span>{label === "Wochenplan" ? "Plan" : label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
