/** A native same-window navigation with an application-supplied return position. */
export const siteNavigationEvent = "edem:site-navigation";

export function notifySiteNavigation(href: string) {
  window.dispatchEvent(new CustomEvent(siteNavigationEvent, { detail: href }));
}
