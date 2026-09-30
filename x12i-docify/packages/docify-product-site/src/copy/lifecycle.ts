/**
 * Copy lifecycle helpers (FR-19).
 */
import type { CopyStatus } from "@x12i/docify-core";

export type CopyFields = {
  copyStatus?: CopyStatus;
  source?: Array<{ kind: string; ref?: string; lines?: string }>;
  sourceHash?: string;
  derivedAt?: string;
  derivedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  gaps?: Array<{ field: string; reason: string }>;
};

/** Absent status is never implied approved — treat as derived (FR-19). */
export function effectiveCopyStatus(
  fields: CopyFields | undefined,
  opts?: { scaffoldPlaceholder?: boolean },
): CopyStatus {
  if (fields?.copyStatus) return fields.copyStatus;
  if (opts?.scaffoldPlaceholder) return "placeholder";
  return "derived";
}

export function isPublishableCopy(status: CopyStatus): boolean {
  return status === "approved";
}

export function needsOwnerAttention(status: CopyStatus): boolean {
  return status === "derived" || status === "gap" || status === "placeholder";
}

export function hasOpenGaps(fields: CopyFields | undefined): boolean {
  return (fields?.gaps?.length ?? 0) > 0 || fields?.copyStatus === "gap";
}
