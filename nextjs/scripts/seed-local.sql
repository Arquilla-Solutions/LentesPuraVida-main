-- LOCAL ONLY test row (npm run db:seed:local). Never run against the real database.
INSERT OR IGNORE INTO orders (ref, created_at, updated_at, status, status_at, name, whatsapp, province, canton, prescription, payment_pref, frame_subtotal)
VALUES ('LPV-TEST1', '2026-12-10T12:00:00Z', '2026-12-10T12:00:00Z', 'no_pagado', '2026-12-10T12:00:00Z', 'Prueba Local', '+50600000000', 'San José', 'Escazú', 'whatsapp', 'sinpe', 75);
