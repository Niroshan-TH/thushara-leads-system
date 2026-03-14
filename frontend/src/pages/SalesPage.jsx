import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function SalesPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiFetch("/sales", { token })
      .then((d) => alive && setRows(d.sales))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token]);

  return (
    <div>
      <h2 className="h5 mb-3">Sales</h2>
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Lead</th>
                <th>Customer</th>
                <th>Model</th>
                <th>Payment</th>
                <th>Delivery date</th>
                <th>Sold by</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sale_id}>
                  <td>{r.sale_id}</td>
                  <td>{r.lead_id}</td>
                  <td>{r.customer_name}</td>
                  <td>{r.bike_model_name}</td>
                  <td>{r.payment_type}</td>
                  <td>{r.delivery_date || "-"}</td>
                  <td>{r.sold_by_name}</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No sales yet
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

