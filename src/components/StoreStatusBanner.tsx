import Link from "next/link";
import { getStoreStatus } from "@/lib/site-config";
import type { Announcement } from "@/lib/types";

export function StoreStatusBanner({
  announcement,
}: {
  announcement: Announcement | null;
}) {
  const status = getStoreStatus();

  return (
    <div className="status-banner" role="region" aria-label="Store status and updates">
      <div className="container status-banner-inner">
        <div className="status-banner-left">
          <span className="status-state">
            {status.label} · {status.detail}
          </span>
          {announcement ? (
            <>
              <span className="status-sep" aria-hidden="true">|</span>
              <span className="status-msg">{announcement.title}</span>
            </>
          ) : null}
        </div>
        {announcement ? (
          <Link href={announcement.ctaHref} className="status-banner-link">
            {announcement.ctaLabel}
          </Link>
        ) : (
          <Link href="/visit" className="status-banner-link">
            4518 Walzem Rd
          </Link>
        )}
      </div>
    </div>
  );
}
