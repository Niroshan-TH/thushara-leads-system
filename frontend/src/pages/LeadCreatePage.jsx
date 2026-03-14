import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

// Colours by bike model (same as LeadsPage filter)
const MODEL_COLORS = {
  "Dio 110 STD": ["blue", "red", "orange"],
  "Dio 110 DLX": ["black mat", "red", "blue", "silver", "gold"],
  "Dio 125 STD": ["black mat", "blue", "red", "grey"],
  "Dio 125 DLX": ["black mat", "blue", "red", "grey"],
  "Shine 125": ["black", "red"],
  "SP125": ["black", "red"],
};
const ALL_COLORS = ["blue", "red", "orange", "black", "black mat", "silver", "gold", "grey"];

export default function LeadCreatePage() {
  const { token } = useAuth();
  const nav = useNavigate();

  const [bikeModels, setBikeModels] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customer_name: "",
    customer_nic: "",
    customer_phone: "",
    customer_address: "",
    customer_city: "",
    bike_model_id: "",
    color_preference: "",
    inquiry_source: "walk_in",
    payment_type: "cash",
    loan_amount: "",
    down_payment: "",
    assigned_salesperson: "",
    next_followup_date: "",
    notes: "",
  });
  const [exchange, setExchange] = useState({
    bike_number: "",
    used_bike_model: "",
    manufactured_year: "",
    registered_year: "",
    color: "",
    license_expired: false,
    condition: "",
    expected_price: "",
    estimated_price: "",
    document_details: "",
    special_notes: "",
  });

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch("/bike-models", { token }),
      apiFetch("/users", { token }).catch(() => ({ users: [] })), // non-admin can still create lead manually w/ assigned id known; for now tolerate
    ])
      .then(([bm, u]) => {
        if (!alive) return;
        setBikeModels(bm.bike_models);
        setUsers(u.users || []);
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token]);

  const colorOptions =
    form.bike_model_id && bikeModels.length
      ? (MODEL_COLORS[bikeModels.find((m) => String(m.bike_model_id) === String(form.bike_model_id))?.model_name] || ALL_COLORS)
      : ALL_COLORS;

  function update(k, v) {
    setForm((s) => {
      const next = { ...s, [k]: v };
      if (k === "bike_model_id") next.color_preference = "";
      return next;
    });
  }
  function updateExchange(k, v) {
    setExchange((s) => ({ ...s, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const body = {
        customer: {
          name: form.customer_name,
          nic: form.customer_nic || null,
          phone: form.customer_phone || null,
          address: form.customer_address || null,
          city: form.customer_city || null,
        },
        bike_model_id: Number(form.bike_model_id),
        color_preference: form.color_preference || null,
        inquiry_source: form.inquiry_source,
        payment_type: form.payment_type,
        loan_amount: form.loan_amount ? String(form.loan_amount) : null,
        down_payment: form.down_payment ? String(form.down_payment) : null,
        assigned_salesperson: Number(form.assigned_salesperson || 0),
        next_followup_date: form.next_followup_date || null,
        notes: form.notes || null,
      };
      if (form.payment_type === "bike_exchange") {
        body.exchange_bike = {
          bike_number: exchange.bike_number || null,
          used_bike_model: exchange.used_bike_model || null,
          manufactured_year: exchange.manufactured_year || null,
          registered_year: exchange.registered_year || null,
          color: exchange.color || null,
          license_expired: !!exchange.license_expired,
          condition: exchange.condition || null,
          expected_price: exchange.expected_price || null,
          estimated_price: exchange.estimated_price || null,
          document_details: exchange.document_details || null,
          special_notes: exchange.special_notes || null,
        };
      }

      const data = await apiFetch("/leads", { token, method: "POST", body });
      nav(`/leads/${data.lead.lead_id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h2 className="h5 mb-3">New Lead</h2>
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <form onSubmit={onSubmit} className="card card-body">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Customer Name</label>
            <input className="form-control" value={form.customer_name} onChange={(e) => update("customer_name", e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label">NIC</label>
            <input className="form-control" value={form.customer_nic} onChange={(e) => update("customer_nic", e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Phone</label>
            <input className="form-control" value={form.customer_phone} onChange={(e) => update("customer_phone", e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label">City</label>
            <input className="form-control" value={form.customer_city} onChange={(e) => update("customer_city", e.target.value)} />
          </div>
          <div className="col-12">
            <label className="form-label">Address</label>
            <input className="form-control" value={form.customer_address} onChange={(e) => update("customer_address", e.target.value)} />
          </div>

          <div className="col-md-6">
            <label className="form-label">Bike Model</label>
            <select className="form-select" value={form.bike_model_id} onChange={(e) => update("bike_model_id", e.target.value)}>
              <option value="">Select model...</option>
              {bikeModels.map((m) => (
                <option key={m.bike_model_id} value={m.bike_model_id}>
                  {m.model_name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Color Preference</label>
            <select className="form-select" value={form.color_preference} onChange={(e) => update("color_preference", e.target.value)}>
              <option value="">Select colour...</option>
              {colorOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Source</label>
            <select className="form-select" value={form.inquiry_source} onChange={(e) => update("inquiry_source", e.target.value)}>
              <option value="walk_in">Walk-in showroom</option>
              <option value="phone">Phone call</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="facebook">Facebook</option>
              <option value="referral">Referral</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Payment Type</label>
            <select className="form-select" value={form.payment_type} onChange={(e) => update("payment_type", e.target.value)}>
              <option value="cash">Cash</option>
              <option value="lease">Lease</option>
              <option value="personal_loan">Personal Loan</option>
              <option value="bike_exchange">Bike Exchange</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Next Follow-up Date</label>
            <input
              type="date"
              className="form-control"
              value={form.next_followup_date}
              onChange={(e) => update("next_followup_date", e.target.value)}
            />
          </div>

          {(form.payment_type === "lease" || form.payment_type === "personal_loan") && (
            <>
              <div className="col-md-6">
                <label className="form-label">Loan Amount</label>
                <input className="form-control" value={form.loan_amount} onChange={(e) => update("loan_amount", e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Down Payment</label>
                <input className="form-control" value={form.down_payment} onChange={(e) => update("down_payment", e.target.value)} />
              </div>
            </>
          )}

          {form.payment_type === "bike_exchange" && (
            <>
              <div className="col-12">
                <hr />
                <h6 className="mb-2">Used bike details (bike exchange)</h6>
              </div>
              <div className="col-md-6">
                <label className="form-label">Bike number</label>
                <input className="form-control" value={exchange.bike_number} onChange={(e) => updateExchange("bike_number", e.target.value)} placeholder="Registration number" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Make / Model</label>
                <input className="form-control" value={exchange.used_bike_model} onChange={(e) => updateExchange("used_bike_model", e.target.value)} placeholder="e.g. Honda Dio 110" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Manufactured year</label>
                <input type="number" className="form-control" min="1990" max="2030" value={exchange.manufactured_year} onChange={(e) => updateExchange("manufactured_year", e.target.value)} placeholder="e.g. 2020" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Registered year</label>
                <input type="number" className="form-control" min="1990" max="2030" value={exchange.registered_year} onChange={(e) => updateExchange("registered_year", e.target.value)} placeholder="e.g. 2020" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Colour</label>
                <input className="form-control" value={exchange.color} onChange={(e) => updateExchange("color", e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Bike condition</label>
                <input className="form-control" value={exchange.condition} onChange={(e) => updateExchange("condition", e.target.value)} placeholder="e.g. Good, Fair" />
              </div>
              <div className="col-md-6">
                <label className="form-label d-block">License expired?</label>
                <div className="form-check form-check-inline">
                  <input type="checkbox" className="form-check-input" id="license_expired" checked={exchange.license_expired} onChange={(e) => updateExchange("license_expired", e.target.checked)} />
                  <label className="form-check-label" htmlFor="license_expired">Yes</label>
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Expected price (LKR)</label>
                <input type="number" className="form-control" value={exchange.expected_price} onChange={(e) => updateExchange("expected_price", e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Estimated price (LKR)</label>
                <input type="number" className="form-control" value={exchange.estimated_price} onChange={(e) => updateExchange("estimated_price", e.target.value)} />
              </div>
              <div className="col-12">
                <label className="form-label">Document details</label>
                <textarea className="form-control" rows={2} value={exchange.document_details} onChange={(e) => updateExchange("document_details", e.target.value)} placeholder="CR, book, etc." />
              </div>
              <div className="col-12">
                <label className="form-label">Special notes</label>
                <textarea className="form-control" rows={2} value={exchange.special_notes} onChange={(e) => updateExchange("special_notes", e.target.value)} />
              </div>
            </>
          )}

          <div className="col-md-6">
            <label className="form-label">Assigned Salesperson</label>
            <select className="form-select" value={form.assigned_salesperson} onChange={(e) => update("assigned_salesperson", e.target.value)}>
              <option value="">Select salesperson...</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
            {!users.length ? <div className="form-text">User list requires manager/admin access.</div> : null}
          </div>

          <div className="col-md-6">
            <label className="form-label">Notes</label>
            <input className="form-control" value={form.notes} onChange={(e) => update("notes", e.target.value)} />
          </div>
        </div>

        <div className="mt-3 d-flex gap-2">
          <button className="btn btn-primary">Create Lead</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => nav("/leads")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

