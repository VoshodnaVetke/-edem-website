"use client";

import { Navigation } from "@edem/ui";
import { usePathname } from "next/navigation";
import deployment from "../../config/deployment.json";
import {
  desktopSiteNavigation,
  mobileSiteNavigation,
  order,
  siteNavigation,
} from "../../config/navigation";
import { siteHref } from "../../config/site-href";
import { SiteProgress } from "./SiteProgress";
import styles from "./SiteHeader.module.css";

/** Single approved Navigation C for desktop, dialogs and fixed mobile tabs. */
export function SiteHeader() {
  const currentHref = siteHref(usePathname());

  return (
    <div className="site-header-shell">
      <Navigation
        className={`edem-layout site-header ${styles.header}`}
        brand={
          <img
            className={styles.logo}
            src={`${deployment.basePath}/images/edem-logo.webp`}
            alt="ЭДЕМ"
            width={384}
            height={159}
          />
        }
        brandHref={siteHref("/")}
        items={siteNavigation}
        primaryAction={currentHref === order.href ? undefined : order}
        desktopItems={desktopSiteNavigation}
        bottomItems={mobileSiteNavigation}
        currentHref={currentHref}
      />
      <SiteProgress />
    </div>
  );
}
