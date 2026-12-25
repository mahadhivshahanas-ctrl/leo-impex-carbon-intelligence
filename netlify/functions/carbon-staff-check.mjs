export default async (request) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...headers, Allow: "POST" } }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : "";

  if (!supabaseUrl || !secretKey) {
    return new Response(
      JSON.stringify({ error: "Server configuration is incomplete" }),
      { status: 500, headers }
    );
  }

  if (!token) {
    return new Response(
      JSON.stringify({ authorized: false, error: "Sign-in required" }),
      { status: 401, headers }
    );
  }

  try {
    // Verify the access token with Supabase Auth.
    const userResponse = await fetch(
  `${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`,
  {
    headers: {
      apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  }
);

    if (!userResponse.ok) {
      return new Response(
        JSON.stringify({ authorized: false, error: "Invalid session" }),
        { status: 401, headers }
      );
    }

    const user = await userResponse.json();

    if (!user.id) {
      return new Response(
        JSON.stringify({ authorized: false, error: "Invalid session" }),
        { status: 401, headers }
      );
    }

    // Only active users listed in the staff authorization table are allowed.
    const staffUrl = new URL(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/carbon_authorized_staff`
    );

    staffUrl.searchParams.set("user_id", `eq.${user.id}`);
    staffUrl.searchParams.set("active", "eq.true");
    staffUrl.searchParams.set("select", "user_id");
    staffUrl.searchParams.set("limit", "1");

    const staffResponse = await fetch(staffUrl, {
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
      },
    });

    if (!staffResponse.ok) {
  const errorDetails = await staffResponse.text();

  console.error("STAFF TABLE ERROR:", {
    status: staffResponse.status,
    details: errorDetails,
  });

  return new Response(
    JSON.stringify({ error: "Unable to verify staff authorization" }),
    { status: 502, headers }
  );
}

    const staffRows = await staffResponse.json();

    if (!Array.isArray(staffRows) || staffRows.length === 0) {
      return new Response(
        JSON.stringify({
          authorized: false,
          error: "This account is not authorized staff",
        }),
        { status: 403, headers }
      );
    }

    return new Response(
      JSON.stringify({ authorized: true }),
      { status: 200, headers }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Staff authorization check failed" }),
      { status: 500, headers }
    );
  }
};