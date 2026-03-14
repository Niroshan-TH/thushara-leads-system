import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiFetch("/dashboard", { token })
      .then((d) => alive && setData(d.dashboard))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token]);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <div className="text-muted">Loading dashboard...</div>;

  return (
    <div>
      <h2 className="h5 mb-3">Dashboard</h2>

      <div className="row g-3 mb-3">
        <div className="col-md-3">
          <div className="card card-body">
            <div className="text-muted">Leads today</div>
            <div className="fs-4 fw-semibold">{data.leads_today}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-body">
            <div className="text-muted">Leads this month</div>
            <div className="fs-4 fw-semibold">{data.leads_this_month}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-body">
            <div className="text-muted">Today follow-ups</div>
            <div className="fs-4 fw-semibold">{data.followups_today}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-body">
            <div className="text-muted">Total bikes sold</div>
            <div className="fs-4 fw-semibold">{data.bikes_sold_total}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Best selling model</div>
            {data.best_selling_model ? (
              <div>
                {data.best_selling_model.model_name}{" "}
                <span className="badge text-bg-primary">{data.best_selling_model.count}</span>
              </div>
            ) : (
              <div className="text-muted">No sales yet</div>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Salesperson performance</div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th className="text-end">Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {data.salesperson_performance.map((r) => (
                    <tr key={r.user_id}>
                      <td>{r.name}</td>
                      <td className="text-end">{r.sales_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

