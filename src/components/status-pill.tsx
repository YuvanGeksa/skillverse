import type { IntegrationStatus, CompatibilityStatus } from "@/lib/catalog/types";

const labels: Record<IntegrationStatus | CompatibilityStatus, string> = {
  active: "Active", demo: "Demo", experimental: "Experimental", coming_soon: "Coming soon",
  verified: "Verified", supported: "Supported", not_supported: "Not supported",
};

export function StatusPill({ status }: { status: IntegrationStatus | CompatibilityStatus }) {
  return <span className={`status-pill status-${status}`}>{labels[status]}</span>;
}
