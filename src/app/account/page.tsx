import { redirect } from "next/navigation";
import { getCustomerSession, sanitizeCustomer } from "@/lib/auth";
import { getCustomerById, listOrdersByCustomer } from "@/lib/store";
import { buildMetadata } from "@/lib/seo";
import { AccountClient } from "@/components/AccountClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Member Wallet",
  description: "View your TRX Hemp Co. points, tier progress, QR check-in code, and past pickup orders.",
  path: "/account",
  noindex: true,
});

export default async function AccountPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect("/account/login?next=/account");
  }
  const customer = await getCustomerById(session.sub);
  if (!customer) {
    redirect("/account/login?next=/account");
  }
  const orders = await listOrdersByCustomer(customer.id);

  return (
    <>
      <div className="page-header">
        <div className="container">
          <span className="eyebrow">San Antonio Loyalty Wallet</span>
          <h1 className="mt-1">My Account</h1>
        </div>
      </div>
      <section className="section-tight">
        <div className="container">
          <AccountClient
            initialCustomer={sanitizeCustomer(customer)}
            initialOrders={orders}
          />
        </div>
      </section>
    </>
  );
}
