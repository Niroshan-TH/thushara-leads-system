import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function FollowupsTodayPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiFetch("/followups/today", { token })
      .then((d) => alive && setRows(d.followups))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token]);

  return (
    <div>
      <h2 className="h5 mb-3">Today's Follow-ups</h2>
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Next follow-up</th>
                <th>Stage</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Model</th>
                <th>Salesperson</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.lead_id}>
                  <td>
                    <Link to={`/leads/${r.lead_id}`}>#{r.lead_id}</Link>
                  </td>
                  <td>{r.followup_date || "-"}</td>
                  <td>{r.followup_stage || "—"}</td>
                  <td>{r.customer_name}</td>
                  <td>{r.customer_phone || "-"}</td>
                  <td>{r.bike_model_name}</td>
                  <td>{r.salesperson_name}</td>
                  <td>{r.notes || "-"}</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-4">
                    No leads with next follow-up date today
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

