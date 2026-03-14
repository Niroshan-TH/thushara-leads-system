const { query } = require("../utils/db");

function toYear(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : null;
}

async function upsert(leadId, data) {
  const existing = await query("SELECT exchange_id FROM exchange_bikes WHERE lead_id = ? LIMIT 1", [leadId]);
  const payload = {
    bike_number: data.bike_number || null,
    used_bike_model: data.used_bike_model || null,
    manufactured_year: toYear(data.manufactured_year),
    registered_year: toYear(data.registered_year),
    color: data.color || null,
    license_expired: data.license_expired ? 1 : 0,
    condition: data.condition || null,
    expected_price: data.expected_price != null ? Number(data.expected_price) : null,
    estimated_price: data.estimated_price != null ? Number(data.estimated_price) : null,
    document_details: data.document_details || null,
    special_notes: data.special_notes || null,
  };

  if (existing[0]) {
    await query(
      `UPDATE exchange_bikes SET
        bike_number = ?, used_bike_model = ?, manufactured_year = ?, registered_year = ?,
        color = ?, license_expired = ?, \`condition\` = ?, expected_price = ?, estimated_price = ?,
        document_details = ?, special_notes = ?
       WHERE lead_id = ?`,
      [
        payload.bike_number,
        payload.used_bike_model,
        payload.manufactured_year,
        payload.registered_year,
        payload.color,
        payload.license_expired,
        payload.condition,
        payload.expected_price,
        payload.estimated_price,
        payload.document_details,
        payload.special_notes,
        leadId,
      ],
    );
  } else {
    await query(
      `INSERT INTO exchange_bikes
        (lead_id, bike_number, used_bike_model, manufactured_year, registered_year, color, license_expired, \`condition\`, expected_price, estimated_price, document_details, special_notes)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        leadId,
        payload.bike_number,
        payload.used_bike_model,
        payload.manufactured_year,
        payload.registered_year,
        payload.color,
        payload.license_expired,
        payload.condition,
        payload.expected_price,
        payload.estimated_price,
        payload.document_details,
        payload.special_notes,
      ],
    );
  }
  const rows = await query("SELECT * FROM exchange_bikes WHERE lead_id = ? LIMIT 1", [leadId]);
  return rows[0] || null;
}

module.exports = { upsert };
