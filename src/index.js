export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/tokens") {
      if (request.method === "GET") {
        const doctors = await env.DB.prepare(
          "SELECT id, name, department, status, delay_minutes FROM doctors ORDER BY id"
        ).all();

        const tokens = await env.DB.prepare(`
          SELECT t.id, t.token_number, t.symptoms, t.status, t.created_at,
                 p.name AS patient_name, p.phone AS patient_phone,
                 d.name AS doctor_name, d.status AS doctor_status, d.delay_minutes
          FROM tokens t
          LEFT JOIN patients p ON t.patient_id = p.id
          LEFT JOIN doctors d ON t.doctor_id = d.id
          ORDER BY t.id DESC
          LIMIT 50
        `).all();

        return Response.json({
          doctors: doctors.results || [],
          tokens: tokens.results || []
        });
      }

      if (request.method === "POST") {
        const body = await request.json();

        if (body.action === "update_doctor") {
          await env.DB.prepare(
            "UPDATE doctors SET status = ?, delay_minutes = ? WHERE id = ?"
          ).bind(body.status, Number(body.delay_minutes || 0), Number(body.doctor_id)).run();

          return Response.json({ ok: true });
        }

        const name = (body.name || "").trim();
        const phone = (body.phone || "").trim();
        const symptoms = (body.symptoms || "").trim();
        const doctorId = Number(body.doctor_id || 1);

        if (!name || !phone) {
          return Response.json({ error: "Name and phone required" }, { status: 400 });
        }

        await env.DB.prepare(
          "INSERT OR IGNORE INTO patients (name, phone) VALUES (?, ?)"
        ).bind(name, phone).run();

        const patient = await env.DB.prepare(
          "SELECT id FROM patients WHERE phone = ?"
        ).bind(phone).first();

        const lastToken = await env.DB.prepare(
          "SELECT COALESCE(MAX(token_number), 100) AS max_token FROM tokens"
        ).first();

        const nextToken = Number(lastToken.max_token) + 1;

        await env.DB.prepare(
          "INSERT INTO tokens (token_number, patient_id, doctor_id, symptoms, status) VALUES (?, ?, ?, ?, 'Waiting')"
        ).bind(nextToken, patient.id, doctorId, symptoms).run();

        return Response.json({ ok: true, token_number: nextToken });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
