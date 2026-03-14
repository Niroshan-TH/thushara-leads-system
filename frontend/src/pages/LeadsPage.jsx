import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

// Colours by bike model (for filter dropdown when model is selected)
const MODEL_COLORS = {
  "Dio 110 STD": ["blue", "red", "orange"],
  "Dio 110 DLX": ["black mat", "red", "blue", "silver", "gold"],
  "Dio 125 STD": ["black mat", "blue", "red", "grey"],
  "Dio 125 DLX": ["black mat", "blue", "red", "grey"],
  "Shine 125": ["black", "red"],
  "SP125": ["black", "red"],
};
const ALL_COLORS = ["blue", "red", "orange", "black", "black mat", "silver", "gold", "grey"];

const PAYMENT_OPTIONS = [
  { value: "", label: "All payment methods" },
  { value: "cash", label: "Cash" },
  { value: "lease", label: "Lease" },
  { value: "personal_loan", label: "Personal Loan" },
  { value: "bike_exchange", label: "Bike Exchange" },
];

export default function LeadsPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [bikeModels, setBikeModels] = useState([]);
  const [filters, setFilters] = useState({
    payment_type: "",
    bike_model_id: "",
    color_preference: "",
  });

  const colorOptions =
    filters.bike_model_id && bikeModels.length
      ? (MODEL_COLORS[bikeModels.find((m) => String(m.bike_model_id) === String(filters.bike_model_id))?.model_name] || ALL_COLORS)
      : ALL_COLORS;

  useEffect(() => {
    let alive = true;
    apiFetch("/bike-models", { token })
      .then((d) => alive && setBikeModels(d.bike_models || []))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [token]);

  useEffect(() => {
    let alive = true;
    const params = new URLSearchParams();
    if (filters.payment_type) params.set("payment_type", filters.payment_type);
    if (filters.bike_model_id) params.set("bike_model_id", filters.bike_model_id);
    if (filters.color_preference) params.set("color_preference", filters.color_preference);
    const qs = params.toString();
    apiFetch(`/leads${qs ? `?${qs}` : ""}`, { token })
      .then((d) => alive && setRows(d.leads))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, filters.payment_type, filters.bike_model_id, filters.color_preference]);

  function updateFilter(name, value) {
    setFilters((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "bike_model_id") next.color_preference = "";
      return next;
    });
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Leads</h2>
        <Link className="btn btn-primary btn-sm" to="/leads/new">
          New Lead
        </Link>
      </div>

      <div className="card card-body mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small text-muted mb-0">Payment method</label>
            <select
              className="form-select form-select-sm"
              value={filters.payment_type}
              onChange={(e) => updateFilter("payment_type", e.target.value)}
            >
              {PAYMENT_OPTIONS.map((o) => (
                <option key={o.value || "all"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted mb-0">Bike model</label>
            <select
              className="form-select form-select-sm"
              value={filters.bike_model_id}
              onChange={(e) => updateFilter("bike_model_id", e.target.value)}
            >
              <option value="">All models</option>
              {bikeModels.map((m) => (
                <option key={m.bike_model_id} value={m.bike_model_id}>
                  {m.model_name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted mb-0">Colour</label>
            <select
              className="form-select form-select-sm"
              value={filters.color_preference}
              onChange={(e) => updateFilter("color_preference", e.target.value)}
            >
              <option value="">All colours</option>
              {colorOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setFilters({ payment_type: "", bike_model_id: "", color_preference: "" })}
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Model</th>
                <th>Colour</th>
                <th>Status</th>
                <th>Follow-up stage</th>
                <th>Payment</th>
                <th>Source</th>
                <th>Next follow-up</th>
                <th>Salesperson</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.lead_id}>
                  <td>
                    <Link to={`/leads/${r.lead_id}`}>{r.lead_id}</Link>
                  </td>
                  <td>{r.customer_name}</td>
                  <td>{r.customer_phone || "-"}</td>
                  <td>{r.bike_model_name}</td>
                  <td>{r.color_preference || "-"}</td>
                  <td>{r.status}</td>
                  <td>{r.followup_stage || "—"}</td>
                  <td>{r.payment_type}</td>
                  <td>{r.inquiry_source}</td>
                  <td>{r.next_followup_date || "-"}</td>
                  <td>{r.salesperson_name}</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan="11" className="text-center text-muted py-4">
                    No leads match the filters
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
