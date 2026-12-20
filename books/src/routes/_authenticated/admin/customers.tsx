import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { AdminPage, Loading, Pill, Section, TableWrap, when } from "@/components/admin/ui";
import { adminCustomers, adminDeliveries } from "@/lib/admin.functions";
import { formatPrice } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/admin/customers")({ component: Customers });

function Customers() {
  const loadCustomers = useServerFn(adminCustomers);
  const loadDeliveries = useServerFn(adminDeliveries);
  const customers = useQuery({ queryKey: ["admin", "customers"], queryFn: () => loadCustomers() });
  const deliveries = useQuery({ queryKey: ["admin", "deliveries"], queryFn: () => loadDeliveries() });
  return (
    <AdminPage title="Customers & deliveries" intro="Accounts, the licences they hold and the files they have downloaded. This page is read-only: licences are granted by a confirmed payment and removed by a refund.">
      <Section title="Customers">
        <Loading state={customers} />
        {customers.data &&
          (customers.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No accounts yet.</p>
          ) : (
            <TableWrap label="Customers">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Joined</th>
                  <th>Email confirmed</th>
                  <th>Paid orders</th>
                  <th>Net spent</th>
                  <th>Licences</th>
                </tr>
              </thead>
              <tbody>
                {customers.data.map((c) => (
                  <tr key={c.id}>
                    <td>{c.email}</td>
                    <td>{c.name || "—"}</td>
                    <td>{when(c.createdAt)}</td>
                    <td>{c.confirmed ? "Yes" : "No"}</td>
                    <td>{c.paidOrders}</td>
                    <td className="tabular-nums">{formatPrice(c.spentCents)}</td>
                    <td>{c.licences}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          ))}
      </Section>
      <Section title="Licences (latest 100)">
        <Loading state={deliveries} />
        {deliveries.data &&
          (deliveries.data.licences.length === 0 ? (
            <p className="text-sm text-muted-foreground">No licences have been granted yet.</p>
          ) : (
            <TableWrap label="Licences">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Customer</th>
                  <th>Order</th>
                  <th>Granted</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.data.licences.map((l) => (
                  <tr key={`${l.user_id}-${l.sku}`}>
                    <td className="font-mono text-xs">{l.sku}</td>
                    <td>{l.orders?.customer_email ?? "—"}</td>
                    <td className="font-mono text-xs">{l.orders?.order_number ?? "—"}</td>
                    <td>{when(l.granted_at)}</td>
                    <td>{l.revoked_at ? <Pill tone="plain">Removed ({l.revoke_reason ?? "revoked"})</Pill> : <Pill tone="good">Active</Pill>}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          ))}
      </Section>
      <Section title="Downloads (latest 100)">
        {deliveries.data &&
          (deliveries.data.downloads.length === 0 ? (
            <p className="text-sm text-muted-foreground">No file has been downloaded yet.</p>
          ) : (
            <TableWrap label="Downloads">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Format</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.data.downloads.map((d) => (
                  <tr key={d.id}>
                    <td className="font-mono text-xs">{d.sku}</td>
                    <td>{d.format.toUpperCase()}</td>
                    <td>{when(d.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          ))}
      </Section>
    </AdminPage>
  );
}
