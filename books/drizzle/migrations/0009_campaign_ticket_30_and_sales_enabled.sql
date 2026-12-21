-- $30 ticket: map to RF-002 (The Velvet Queue, $30.00, book) so the foundation
-- $30 preset can start a checkout instead of failing with RF_TICKET_UNMAPPED.
-- Enable sales on the six mapped campaign products (published defaults true).
-- 15000 stays unmapped: foundation presets are 20/30/50/100/250/500.
update public.campaign_ticket_mappings set sku = 'RF-002' where ticket_cents = 3000;

update public.products set sales_enabled = true
where sku in ('RF-001', 'RF-002', 'RF-003', 'RF-004', 'RF-K01', 'RF-K04');
