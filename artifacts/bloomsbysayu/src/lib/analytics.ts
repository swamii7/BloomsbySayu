type AnalyticsData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track(name: string, data?: AnalyticsData): void | Promise<unknown>;
    };
  }
}

// Replit provides the tracker on published sites with analytics enabled.
// Never include search text, contact details, or other personal information.
export function trackEvent(name: string, data?: AnalyticsData): void {
  if (typeof window === "undefined") return;
  try {
    void Promise.resolve(window.umami?.track(name, data)).catch(() => {
      // Network failures are optional too.
    });
  } catch {
    // Tracking is optional and must never interrupt shopping.
  }
}
