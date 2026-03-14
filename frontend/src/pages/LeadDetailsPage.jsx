import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function LeadDetailsPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [lead, setLead] = useState(null);
  const [error, setError] = useState("");
  const [followupNotes, setFollowupNotes] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [convertDeliveryDate, setConvertDeliveryDate] = useState("");
  const [editingExchange, setEditingExchange] = useState(false);
  const [exchangeForm, setExchangeForm] = useState({});

  async function refresh() {
    const d = await apiFetch(`/leads/${id}`, { token });
    setLead(d.lead);
  }

  useEffect(() => {
    let alive = true;
    apiFetch(`/leads/${id}`, { token })
      .then((d) => alive && setLead(d.lead))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [id, token]);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!lead) return <div className="text-muted">Loading lead...</div>;

  async function addFollowup() {
    setError("");
    try {
      await apiFetch("/followups", {
        token,
        method: "POST",
        body: { lead_id: lead.lead_id, followup_date: followupDate, notes: followupNotes || null },
      });
      setFollowupDate("");
      setFollowupNotes("");
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  async function convertToSale() {
    setError("");
    try {
      await apiFetch("/sales/convert", {
        token,
        method: "POST",
        body: { lead_id: lead.lead_id, delivery_date: convertDeliveryDate || null },
      });
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  function startEditExchange() {
    const eb = lead.exchange_bike || {};
    setExchangeForm({
      bike_number: eb.bike_number || "",
      used_bike_model: eb.used_bike_model || "",
      manufactured_year: eb.manufactured_year ?? "",
      registered_year: eb.registered_year ?? "",
      color: eb.color || "",
      license_expired: !!eb.license_expired,
      condition: eb.condition || "",
      expected_price: eb.expected_price ?? "",
      estimated_price: eb.estimated_price ?? "",
      document_details: eb.document_details || "",
      special_notes: eb.special_notes || "",
    });
    setEditingExchange(true);
  }

  async function saveExchange() {
    setError("");
    try {
      const body = {
        bike_number: exchangeForm.bike_number || null,
        used_bike_model: exchangeForm.used_bike_model || null,
        manufactured_year: exchangeForm.manufactured_year || null,
        registered_year: exchangeForm.registered_year || null,
        color: exchangeForm.color || null,
        license_expired: !!exchangeForm.license_expired,
        condition: exchangeForm.condition || null,
        expected_price: exchangeForm.expected_price != null && exchangeForm.expected_price !== "" ? Number(exchangeForm.expected_price) : null,
        estimated_price: exchangeForm.estimated_price != null && exchangeForm.estimated_price !== "" ? Number(exchangeForm.estimated_price) : null,
        document_details: exchangeForm.document_details || null,
        special_notes: exchangeForm.special_notes || null,
      };
      await apiFetch(`/leads/${lead.lead_id}/exchange`, { token, method: "PUT", body: { exchange_bike: body } });
      setEditingExchange(false);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h2 className="h5 mb-1">Lead #{lead.lead_id}</h2>
          <div className="text-muted">
            {lead.customer_name} • {lead.customer_phone || "No phone"} • {lead.customer_city || "No city"}
          </div>
        </div>
        <div className="text-end">
          {lead.followup_stage ? <span className="badge text-bg-info me-1">{lead.followup_stage}</span> : null}
          <span className="badge text-bg-secondary">{lead.status}</span>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Customer details</div>
            <div className="row g-2 small">
              <div className="col-md-4">
                <span className="text-muted">Name:</span> {lead.customer_name}
              </div>
              <div className="col-md-4">
                <span className="text-muted">Contact:</span> {lead.customer_phone || "—"}
              </div>
              <div className="col-md-4">
                <span className="text-muted">NIC:</span> {lead.customer_nic || "—"}
              </div>
              <div className="col-md-4">
                <span className="text-muted">City:</span> {lead.customer_city || "—"}
              </div>
              <div className="col-md-8">
                <span className="text-muted">Address:</span> {lead.customer_address || "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Motorcycle interest</div>
            <div>
              <div>
                <span className="text-muted">Model:</span> {lead.bike_model_name}
              </div>
              <div>
                <span className="text-muted">Color:</span> {lead.color_preference || "-"}
              </div>
              <div>
                <span className="text-muted">Source:</span> {lead.inquiry_source}
              </div>
              <div>
                <span className="text-muted">Payment:</span> {lead.payment_type}
              </div>
              <div>
                <span className="text-muted">Salesperson:</span> {lead.salesperson_name}
              </div>
              <div>
                <span className="text-muted">Next follow-up:</span> {lead.next_followup_date || "-"}
              </div>
              {lead.followup_stage ? (
                <div>
                  <span className="text-muted">Follow-up stage:</span> {lead.followup_stage}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {lead.payment_type === "bike_exchange" && (
          <div className="col-12">
            <div className="card card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="fw-semibold">Used bike (exchange)</div>
                {!editingExchange && lead.exchange_bike && (
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={startEditExchange}>
                    Edit
                  </button>
                )}
              </div>
              {editingExchange ? (
                <div className="row g-2">
                  <div className="col-md-4"><label className="form-label small">Bike number</label><input className="form-control form-control-sm" value={exchangeForm.bike_number} onChange={(e) => setExchangeForm((s) => ({ ...s, bike_number: e.target.value }))} /></div>
                  <div className="col-md-4"><label className="form-label small">Make / Model</label><input className="form-control form-control-sm" value={exchangeForm.used_bike_model} onChange={(e) => setExchangeForm((s) => ({ ...s, used_bike_model: e.target.value }))} /></div>
                  <div className="col-md-2"><label className="form-label small">Mfg year</label><input type="number" className="form-control form-control-sm" value={exchangeForm.manufactured_year} onChange={(e) => setExchangeForm((s) => ({ ...s, manufactured_year: e.target.value }))} /></div>
                  <div className="col-md-2"><label className="form-label small">Reg year</label><input type="number" className="form-control form-control-sm" value={exchangeForm.registered_year} onChange={(e) => setExchangeForm((s) => ({ ...s, registered_year: e.target.value }))} /></div>
                  <div className="col-md-4"><label className="form-label small">Colour</label><input className="form-control form-control-sm" value={exchangeForm.color} onChange={(e) => setExchangeForm((s) => ({ ...s, color: e.target.value }))} /></div>
                  <div className="col-md-4"><label className="form-label small">Condition</label><input className="form-control form-control-sm" value={exchangeForm.condition} onChange={(e) => setExchangeForm((s) => ({ ...s, condition: e.target.value }))} /></div>
                  <div className="col-md-4">
                    <label className="form-label small d-block">License expired?</label>
                    <div className="form-check"><input type="checkbox" className="form-check-input" checked={exchangeForm.license_expired} onChange={(e) => setExchangeForm((s) => ({ ...s, license_expired: e.target.checked }))} /><label className="form-check-label small">Yes</label></div>
                  </div>
                  <div className="col-md-4"><label className="form-label small">Expected price</label><input type="number" className="form-control form-control-sm" value={exchangeForm.expected_price} onChange={(e) => setExchangeForm((s) => ({ ...s, expected_price: e.target.value }))} /></div>
                  <div className="col-md-4"><label className="form-label small">Estimated price</label><input type="number" className="form-control form-control-sm" value={exchangeForm.estimated_price} onChange={(e) => setExchangeForm((s) => ({ ...s, estimated_price: e.target.value }))} /></div>
                  <div className="col-12"><label className="form-label small">Document details</label><textarea className="form-control form-control-sm" rows={2} value={exchangeForm.document_details} onChange={(e) => setExchangeForm((s) => ({ ...s, document_details: e.target.value }))} /></div>
                  <div className="col-12"><label className="form-label small">Special notes</label><textarea className="form-control form-control-sm" rows={2} value={exchangeForm.special_notes} onChange={(e) => setExchangeForm((s) => ({ ...s, special_notes: e.target.value }))} /></div>
                  <div className="col-12">
                    <button type="button" className="btn btn-primary btn-sm me-2" onClick={saveExchange}>Save</button>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setEditingExchange(false)}>Cancel</button>
                  </div>
                </div>
              ) : lead.exchange_bike ? (
                <div className="small">
                  <div><span className="text-muted">Bike number:</span> {lead.exchange_bike.bike_number || "-"}</div>
                  <div><span className="text-muted">Make/Model:</span> {lead.exchange_bike.used_bike_model || "-"}</div>
                  <div><span className="text-muted">Manufactured year:</span> {lead.exchange_bike.manufactured_year ?? "-"}</div>
                  <div><span className="text-muted">Registered year:</span> {lead.exchange_bike.registered_year ?? "-"}</div>
                  <div><span className="text-muted">Colour:</span> {lead.exchange_bike.color || "-"}</div>
                  <div><span className="text-muted">License expired:</span> {lead.exchange_bike.license_expired ? "Yes" : "No"}</div>
                  <div><span className="text-muted">Condition:</span> {lead.exchange_bike.condition || "-"}</div>
                  <div><span className="text-muted">Expected price:</span> {lead.exchange_bike.expected_price ?? "-"}</div>
                  <div><span className="text-muted">Estimated price:</span> {lead.exchange_bike.estimated_price ?? "-"}</div>
                  <div><span className="text-muted">Document details:</span> {lead.exchange_bike.document_details || "-"}</div>
                  <div><span className="text-muted">Special notes:</span> {lead.exchange_bike.special_notes || "-"}</div>
                </div>
              ) : (
                <div className="text-muted small">No used bike details yet. <button type="button" className="btn btn-link btn-sm p-0" onClick={startEditExchange}>Add details</button></div>
              )}
            </div>
          </div>
        )}

        <div className="col-md-6">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Convert to sale</div>
            {lead.sale ? (
              <div className="alert alert-success mb-0">
                Converted to sale (Sale ID: {lead.sale.sale_id})
              </div>
            ) : (
              <div className="d-flex gap-2 align-items-end">
                <div className="flex-grow-1">
                  <label className="form-label">Delivery date (optional)</label>
                  <input
                    type="date"
                    className="form-control"
                    value={convertDeliveryDate}
                    onChange={(e) => setConvertDeliveryDate(e.target.value)}
                  />
                </div>
                <button className="btn btn-success" onClick={convertToSale}>
                  Convert
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="col-12">
          <div className="card card-body">
            <div className="fw-semibold mb-2">Follow-ups</div>

            <div className="row g-2 mb-3">
              <div className="col-md-3">
                <label className="form-label">Follow-up date</label>
                <input type="date" className="form-control" value={followupDate} onChange={(e) => setFollowupDate(e.target.value)} />
              </div>
              <div className="col-md-7">
                <label className="form-label">Notes</label>
                <input className="form-control" value={followupNotes} onChange={(e) => setFollowupNotes(e.target.value)} />
              </div>
              <div className="col-md-2 d-grid">
                <label className="form-label">&nbsp;</label>
                <button className="btn btn-primary" onClick={addFollowup} disabled={!followupDate}>
                  Add
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Created at</th>
                  </tr>
                </thead>
                <tbody>
                  {lead.followups.map((f) => (
                    <tr key={f.followup_id}>
                      <td>{f.followup_date}</td>
                      <td>{f.status}</td>
                      <td>{f.notes || "-"}</td>
                      <td>{String(f.created_at)}</td>
                    </tr>
                  ))}
                  {!lead.followups.length ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">
                        No follow-ups yet
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

