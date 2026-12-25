
export default async (request) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  const respond = (status, data) =>
    new Response(JSON.stringify(data), { status, headers });

  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return respond(500, { error: "Database configuration is missing" });
  }

  const baseUrl = supabaseUrl.replace(/\/+$/, "");

  try {
    const body = await request.json();
    const records = Array.isArray(body.records) ? body.records : [body];

    if (records.length < 1 || records.length > 100) {
      return respond(400, { error: "Submit between 1 and 100 records" });
    }

    const rows = records.map((record) => {
      const quantity = Number(record.quantityTonnes);
      const avoided = Number(record.co2eAvoidedTonnes);

      if (
        typeof record.id !== "string" || !record.id.trim() ||
        typeof record.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(record.date) ||
        typeof record.materialId !== "string" || !record.materialId.trim() ||
        typeof record.polymer !== "string" || !record.polymer.trim() ||
        typeof record.grade !== "string" || !record.grade.trim() ||
        !Number.isFinite(quantity) || quantity <= 0 ||
        !Number.isFinite(avoided) || avoided < 0
      ) {
        throw new Error("INVALID_RECORD");
      }

      return {
        id: record.id,
        calculation_date: record.date,
        material_id: record.materialId,
        polymer: record.polymer,
        grade: record.grade,
        quantity_tonnes: quantity,
        co2e_avoided_tonnes: avoided,
        operator_name:
          typeof record.operator === "string" && record.operator.trim()
            ? record.operator.trim().slice(0, 100)
            : "Office user",
        reference:
          typeof record.ref === "string"
            ? record.ref.trim().slice(0, 100)
            : "",
      };
    });

    const saveResponse = await fetch(
      `${baseUrl}/rest/v1/carbon_calculation_records`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(rows),
      }
    );

    if (!saveResponse.ok) {
      console.error("Supabase save failed:", saveResponse.status);
      return respond(502, { error: "Database save failed" });
    }

    return respond(200, {
      success: true,
      savedCount: rows.length,
    });

  } catch (error) {
    if (
      error instanceof SyntaxError ||
      error.message === "INVALID_RECORD"
    ) {
      return respond(400, { error: "Invalid calculation record data" });
    }

    console.error("Carbon save error:", error);
    return respond(500, { error: "Unable to save calculation records" });
  }
};
