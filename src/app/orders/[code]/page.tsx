import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByCode } from "@/lib/store";
import { buildMetadata } from "@/lib/seo";
import { OrderTrackerClient } from "@/components/OrderTrackerClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Pickup Order Status",
  description: "Track your TRX Hemp Co. pickup reservation status.",
  path: "/orders",
  noindex: true,
});

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const order = await getOrderByCode(code);
  if (!order) notFound();

  return (
    <>
      <div className="page-header">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/menu">Menu</Link>
            <span>/</span>
            <span>Order {order.orderCode}</span>
          </nav>
          <h1>Pickup Reserved.</h1>
          <p>Show your pickup code and a valid 21+ government ID at 4518 Walzem Rd.</p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <OrderTrackerClient initialOrder={order} />
        </div>
      </section>
    </>
  );
}
