import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_ENDPOINT = import.meta.env.VITE_API_URL;
const MAX_CARDS = 9;

const FALLBACK_DATA = [
  { sr_type: "Graffiti Removal Request", total_requests: 215, open_requests: 42 },
  { sr_type: "Pothole in Street Complaint", total_requests: 184, open_requests: 67 },
  { sr_type: "Street Light Out Complaint", total_requests: 149, open_requests: 51 },
  { sr_type: "Rodent Baiting/Rat Complaint", total_requests: 132, open_requests: 29 },
  { sr_type: "Tree Trim Request", total_requests: 98, open_requests: 64 },
  { sr_type: "Abandoned Vehicle Complaint", total_requests: 87, open_requests: 31 },
];

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const openRate = (item) =>
  item.total_requests ? item.open_requests / item.total_requests : 0;

const SORTERS = {
  total: (a, b) => b.total_requests - a.total_requests,
  openRate: (a, b) => openRate(b) - openRate(a),
};

async function fetchWithRetry(url) {
  let res = await fetch(url);
  if (res.status === 503) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    res = await fetch(url);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

async function loadSummary() {
  const raw = await (await fetchWithRetry(API_ENDPOINT)).json();
  if (Array.isArray(raw)) return raw;
  return typeof raw?.body === "string" ? JSON.parse(raw.body) : [];
}

function Kpi({ label, value }) {
  return (
    <div className="kpi-card">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
    </div>
  );
}

function RequestCard({ item }) {
  const { sr_type, total_requests, open_requests } = item;
  const openPct = percent(open_requests, total_requests);
  const resolvedPct = 100 - openPct;
  const resolvedCount = item.resolved_requests ?? total_requests - open_requests;

  return (
    <article className="row-card">
      <div className="row-top">
        <h3>{sr_type}</h3>
        <span className="count-pill">{total_requests.toLocaleString()} total</span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${resolvedPct}%` }} />
      </div>

      <div className="row-meta">
        <span>{resolvedCount.toLocaleString()} Resolved ({resolvedPct}%)</span>
        <span>{open_requests.toLocaleString()} Open ({openPct}%)</span>
      </div>
    </article>
  );
}

export default function App() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("total");
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const items = API_ENDPOINT ? await loadSummary() : [];
        if (items.length === 0) throw new Error("No data available");
        setData(items);
      } catch (err) {
        console.error("Using fallback data:", err);
        setData(FALLBACK_DATA);
        setUsingFallback(true);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const visible = useMemo(() => {
    const query = search.toLowerCase();
    return data
      .filter((item) => item.sr_type.toLowerCase().includes(query))
      .sort(SORTERS[sortBy])
      .slice(0, MAX_CARDS);
  }, [data, search, sortBy]);

  const totals = useMemo(() => {
    const total = data.reduce((sum, i) => sum + (i.total_requests || 0), 0);
    const open = data.reduce((sum, i) => sum + (i.open_requests || 0), 0);
    return { total, open, closedRate: percent(total - open, total) };
  }, [data]);

  const lastUpdated = data[0]?.updated_at
    ? new Date(data[0].updated_at).toLocaleString()
    : "Sample Snapshot";

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Chicago 311 Service Insights</h1>
          <p className="subtitle">
            Municipal service request volume &amp; resolution tracking across Chicago
          </p>
        </div>
        <span className={`badge ${usingFallback ? "badge-warn" : "badge-live"}`}>
          {usingFallback ? "Demo Data Mode" : `Live AWS Sync • ${lastUpdated}`}
        </span>
      </header>

      <section className="kpi-grid" aria-label="Key Metrics">
        <Kpi label="Tracked Requests" value={totals.total.toLocaleString()} />
        <Kpi label="Open Backlog" value={totals.open.toLocaleString()} />
        <Kpi label="Resolution Rate" value={`${totals.closedRate}%`} />
      </section>

      <section className="controls">
        <input
          type="text"
          placeholder="Filter by request type (e.g., Pothole, Graffiti)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Filter service request types"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort categories"
        >
          <option value="total">Sort by: Highest Volume</option>
          <option value="openRate">Sort by: Highest % Unresolved</option>
        </select>
      </section>

      {loading ? (
        <p className="status-msg">Loading municipal insights...</p>
      ) : visible.length === 0 ? (
        <p className="status-msg">No service categories match "{search}".</p>
      ) : (
        <section className="dashboard-container">
          <div className="cards-grid">
            {visible.map((item) => (
              <RequestCard key={item.sr_type} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}