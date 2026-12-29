import { buildMetadata } from "@/lib/seo";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata = buildMetadata({
  title: "Pickup Checkout",
  description:
    "Reserve your TRX Hemp Co. pickup order online as a guest or member. Pay in store at 4518 Walzem Rd with cash or card. 21+ photo ID required.",
  path: "/checkout",
  noindex: true,
});

export default function CheckoutPage() {
  return (
    <>
      <div className="page-header">
        <div className="container">
          <span className="eyebrow">4518 Walzem Rd · Guest &amp; Member Pickup</span>
          <h1 className="mt-1">Pickup Checkout</h1>
          <p>
            No online payment and no shipping. Reserve your items in under a
            minute and pay in store with a valid 21+ government photo ID.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <CheckoutClient />
        </div>
      </section>
    </>
  );
}
