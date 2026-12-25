
// Public, read-only carbon report endpoint.
// SUPABASE_SECRET_KEY must remain server-side.

export default async (request) => {
  const origin = request.headers.get("origin") || "";

  const allowedOrigins = new Set([
    "https://leoimpex.net",
    "https://www.leoimpex.net",
    "http://localhost:8888",
    "http://localhost:8443",
  ]);

  const allowOrigin = allowedOrigins.has(origin)
    ? origin
    : "https://www.leoimpex.net";

  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": allowOrigin,
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "X-Content-Type-Options": "nosniff",
  };

  const respond = (status, body) =>
    new Response(JSON.stringify(body), { status, headers });

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (request.method !== "GET") {
    return respond(405, {
      sourceStatus: "unavailable",
      error: "Method not allowed",
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase environment configuration");

    return respond(500, {
      sourceStatus: "unavailable",
      error: "Database configuration is missing",
    });
  }

  try {
    const baseUrl = new URL(supabaseUrl);

    if (
      baseUrl.protocol !== "https:" ||
      !baseUrl.hostname.endsWith(".supabase.co")
    ) {
      throw new Error("Invalid Supabase project URL");
    }

    const pageSize = 1000;
    let offset = 0;
    let allRows = [];

    // Read all records, including material details.
    while (true) {
      const url = new URL(
        `${baseUrl.origin}/rest/v1/carbon_calculation_records`
      );

      url.searchParams.set(
        "select",
        "id,calculation_date,material_id,polymer,grade,quantity_tonnes,co2e_avoided_tonnes,created_at"
      );

      url.searchParams.set("order", "created_at.asc,id.asc");
      url.searchParams.set("limit", String(pageSize));
      url.searchParams.set("offset", String(offset));

      const response = await fetch(url, {
        method: "GET",
        headers: {
          apikey: supabaseKey,
          "User-Agent": "leo-impex-carbon-report/1.0",
        },
      });

      if (!response.ok) {
        const detail = await response.text();

        console.error(
          "Supabase report query failed:",
          response.status,
          detail
        );

        return respond(502, {
          sourceStatus: "unavailable",
          error: "Unable to read reporting records",
        });
      }

      const page = await response.json();

      if (!Array.isArray(page)) {
        return respond(502, {
          sourceStatus: "unavailable",
          error: "Unexpected database response",
        });
      }

      allRows = allRows.concat(page);

      if (page.length < pageSize) break;

      offset += pageSize;
    }

    // Cumulative company totals.
    const totalCo2eAvoidedTonnes = allRows.reduce(
      (sum, row) =>
        sum + (Number(row.co2e_avoided_tonnes) || 0),
      0
    );

    const totalQuantityTonnes = allRows.reduce(
      (sum, row) =>
        sum + (Number(row.quantity_tonnes) || 0),
      0
    );

    // Latest actual database record.
    const latest = allRows.length > 0
      ? allRows[allRows.length - 1]
      : null;

    const dates = allRows
      .map((row) => row.created_at || row.calculation_date)
      .filter(Boolean)
      .sort();

    // Return only the latest record's public calculation details.
    // Emission factors and provenance are omitted because
    // they are not currently stored in the database.
    const records = latest
      ? [{
          id: latest.id,
          date: latest.calculation_date,
          material: latest.polymer || latest.material_id,
          materialId: latest.material_id,
          grade: latest.grade,
          quantityTonnes: Number(latest.quantity_tonnes),
          co2eAvoidedTonnes: Number(
            latest.co2e_avoided_tonnes
          ),
        }]
      : [];

    const report = {
      sourceStatus: "connected",
      totalCo2eAvoidedTonnes,
      totalCo2eAvoidedKg: totalCo2eAvoidedTonnes * 1000,
      totalQuantityTonnes,
      recordCount: allRows.length,
      lastUpdated: dates.length > 0
        ? dates[dates.length - 1]
        : null,
      unit: "kg CO2e",
      scope:
        "Cumulative total of records saved in carbon_calculation_records",
      records,
    };

    console.log(
      "Carbon report generated:",
      report.recordCount,
      "records"
    );

    return respond(200, report);

  } catch (error) {
    console.error("Carbon report error:", error.message);

    return respond(500, {
      sourceStatus: "unavailable",
      error: "Unable to prepare carbon report",
    });
  }
};
