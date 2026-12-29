import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Staff Portal",
  description: "TRX Hemp Co. internal staff and POS operations dashboard.",
  path: "/admin",
  noindex: true,
});

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
