
const supabaseUrl = "https://hqtivdijdhwxxpahuzsq.supabase.co";

const userId = "48f53c2a-5854-4a4d-acce-1f2780ae8421";

const email = "814724243078@trp.srmtrichy.edu.in";
const newPassword = "814724243078";

const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!secretKey) {
  console.error("Missing SUPABASE_SECRET_KEY environment variable.");
  process.exit(1);
}

if (
  email.includes("YOUR_ACCESSIBLE_EMAIL") ||
  newPassword.includes("REPLACE_WITH")
) {
  console.error("Edit the email and password placeholders first.");
  process.exit(1);
}

const response = await fetch(
  `${supabaseUrl}/auth/v1/admin/users/${userId}`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
    },
    body: JSON.stringify({
      email,
      password: newPassword,
      email_confirm: true,
    }),
  }
);

const result = await response.json();

if (!response.ok) {
  console.error("Update failed:", result.msg || result.message || result.error || response.status);
  process.exit(1);
}

console.log("Staff account updated successfully.");
console.log("User ID:", result.id);
console.log("Email:", result.email);
console.log("Keep this user ID unchanged to preserve staff authorization.");
