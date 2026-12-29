import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Pickup Bag",
  description: "Review your TRX Hemp Co. pickup bag before reserving your window.",
  path: "/cart",
  noindex: true,
});

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
