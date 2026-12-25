
import { useEffect, useState } from "react";
import { getDemoMode, setDemoMode } from "./data/storage";
import Dashboard from "./pages/Dashboard";
import Calculator from "./pages/Calculator";
import MaterialDatabase from "./pages/MaterialDatabase";
import CarbonRecords from "./pages/CarbonRecords";
import Transparency from "./pages/Transparency";
import Reports from "./pages/Reports";
import Admin from "./pages/Admin";
import DataInput from "./pages/DataInput";
import AIAnalyst from "./pages/AIAnalyst";
import PublicCarbonPreview from "./pages/PublicCarbonPreview";

type Page =
  | "dashboard"
  | "calculator"
  | "data-input"
  | "ai"
  | "materials"
  | "records"
  | "transparency"
  | "reports"
  | "admin"
  | "public-preview";

interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
  tag?: string;
  group?: string;
}

function IconDashboard() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".9" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".5" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".5" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7" />
    </svg>
  );
}

function IconCalc() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconDB() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <ellipse cx="8" cy="4.5" rx="5" ry="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 4.5v3c0 1.38 2.24 2.5 5 2.5s5-1.12 5-2.5v-3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 7.5v3c0 1.38 2.24 2.5 5 2.5s5-1.12 5-2.5v-3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconRecords() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 4h10M3 8h10M3 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1.5 8C3 4.5 5 2.5 8 2.5S13 4.5 14.5 8C13 11.5 11 13.5 8 13.5S3 11.5 1.5 8z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconReport() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="3" y="2" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 6h4M6 9h4M6 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconAdmin() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.5v1M8 13.5v1M1.5 8h1M13.5 8h1M3.4 3.4l.7.7M11.9 11.9l.7.7M3.4 12.6l.7-.7M11.9 4.1l.7-.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <IconDashboard />, group: "Overview" },
  { id: "calculator", label: "Calculator", icon: <IconCalc />, tag: "MAIN", group: "Overview" },
  { id: "data-input", label: "Data Input", icon: <IconRecords />, tag: "NEW", group: "Overview" },
  { id: "ai", label: "Carbon AI", icon: <IconReport />, tag: "AI", group: "Overview" },
  { id: "materials", label: "Material Database", icon: <IconDB />, group: "Data" },
  { id: "records", label: "Carbon Records", icon: <IconRecords />, group: "Data" },
  { id: "transparency", label: "Data & Sources", icon: <IconEye />, group: "Data" },
  { id: "reports", label: "Reports", icon: <IconReport />, group: "Export" },
  { id: "admin", label: "Admin", icon: <IconAdmin />, group: "Export" },
  { id: "public-preview", label: "Public Website Popup", icon: <IconEye />, tag: "PREVIEW", group: "Export" },
];

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [demoMode, setDemoModeState] = useState(getDemoMode());

  useEffect(() => {
    const sync = () => setDemoModeState(getDemoMode());

    window.addEventListener("carbon-mode-updated", sync);

    return () =>
      window.removeEventListener("carbon-mode-updated", sync);
  }, []);

  const PAGE_MAP: Record<Page, React.ReactNode> = {
    dashboard: <Dashboard />,
    calculator: <Calculator />,
    "data-input": <DataInput />,
    ai: <AIAnalyst />,
    materials: <MaterialDatabase />,
    records: <CarbonRecords />,
    transparency: <Transparency />,
    reports: <Reports />,
    admin: <Admin />,
    "public-preview": <PublicCarbonPreview />,
  };

  const groups = [...new Set(NAV.map((n) => n.group))];

  return (
    <div
      className="flex h-full"
      style={{
        background: "#07111a",
        fontFamily: "Outfit, sans-serif",
      }}
    >
      {/* Sidebar */}
      <aside
        className="flex-col border-r transition-all duration-200 shrink-0"
        style={{
          width: sidebarOpen ? "228px" : "56px",
          minWidth: sidebarOpen ? "228px" : "56px",
          background: "#080f18",
          borderColor: "#131f2e",
          display: "flex",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 border-b shrink-0"
          style={{
            height: "56px",
            borderColor: "#131f2e",
          }}
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm"
            style={{
              background: "#10c97c",
              color: "#07111a",
            }}
          >
            L
          </div>

          {sidebarOpen && (
            <div className="overflow-hidden min-w-0">
              <p
                className="font-bold text-sm leading-tight whitespace-nowrap"
                style={{ color: "#dde8f0" }}
              >
                Leo Impex
              </p>

              <p
                className="mono text-xs whitespace-nowrap"
                style={{ color: "#2e4a62" }}
              >
                Carbon Intelligence
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 space-y-5 overflow-y-auto px-2">
          {groups.map((group) => {
            const items = NAV.filter((n) => n.group === group);

            return (
              <div key={group}>
                {sidebarOpen && (
                  <p
                    className="mono text-xs tracking-widest px-3 mb-1.5"
                    style={{ color: "#1e3347" }}
                  >
                    {group?.toUpperCase()}
                  </p>
                )}

                <div className="space-y-0.5">
                  {items.map((item) => {
                    const active = page === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setPage(item.id)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
                        style={{
                          background: active ? "#10c97c12" : "transparent",
                          color: active ? "#10c97c" : "#3a5670",
                        }}
                        title={!sidebarOpen ? item.label : undefined}
                      >
                        <span
                          className="shrink-0"
                          style={{ opacity: active ? 1 : 0.7 }}
                        >
                          {item.icon}
                        </span>

                        {sidebarOpen && (
                          <>
                            <span className="text-sm font-medium whitespace-nowrap flex-1">
                              {item.label}
                            </span>

                            {item.tag && (
                              <span
                                className="mono text-xs px-1.5 py-0.5 rounded shrink-0"
                                style={{
                                  background: "#10c97c18",
                                  color: "#10c97c",
                                }}
                              >
                                {item.tag}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Toggle */}
        <div
          className="border-t p-2 shrink-0"
          style={{ borderColor: "#131f2e" }}
        >
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center py-2 rounded-xl transition-all hover:opacity-70"
            style={{ color: "#2e4a62" }}
          >
            <span className="mono text-xs">
              {sidebarOpen ? "←" : "→"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className="flex items-center justify-between px-6 border-b shrink-0"
          style={{
            height: "56px",
            background: "#080f18",
            borderColor: "#131f2e",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="mono text-xs"
              style={{ color: "#2e4a62" }}
            >
              Leo Impex
            </span>

            <span style={{ color: "#131f2e" }}>/</span>

            <span
              className="text-sm font-semibold"
              style={{ color: "#dde8f0" }}
            >
              {NAV.find((n) => n.id === page)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDemoMode(!demoMode)}
              title={
                demoMode
                  ? "Turn off demo records and show only your stored data"
                  : "Turn on illustrative demo records"
              }
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all hover:opacity-90"
              style={{
                background: demoMode ? "#0d2e20" : "#132333",
                borderColor: demoMode ? "#10c97c20" : "#234058",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: demoMode ? "#10c97c" : "#8ba4b8",
                }}
              />

              <span
                className="mono text-xs"
                style={{
                  color: demoMode ? "#10c97c" : "#8ba4b8",
                }}
              >
                {demoMode ? "Demo Mode" : "Live Data"}
              </span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {PAGE_MAP[page]}
        </main>
      </div>
    </div>
  );
}
