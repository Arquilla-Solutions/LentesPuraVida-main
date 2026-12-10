# Notes

## Orders board admins (2026-12-10)
Sebastian approved adding his dad, John (jarceq@lentespuravida.com), to the orders board.
ADMIN_EMAILS must keep both admin emails:
`ADMIN_EMAILS = "sebastian@arquillasolutions.com,jarceq@lentespuravida.com"`
The Next.js rebuild on the `nextjs` branch must keep both emails. If it rebuilds the admin check,
read both addresses from the equivalent env var or config. Do not drop John's email.
The Cloudflare Access app "Pedidos" policy "Pedidos: Sebastian" also allows both emails.
