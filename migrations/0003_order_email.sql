-- Optional customer email on an order (Next.js checkout, additive). Existing rows and the Astro
-- checkout (which never sends it) get ''. Used for the order confirmation email and shown on the board.
ALTER TABLE orders ADD COLUMN email TEXT NOT NULL DEFAULT '';
