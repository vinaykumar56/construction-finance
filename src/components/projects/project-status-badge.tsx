import type { ProjectStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/badge";
import { PROJECT_STATUS_LABELS } from "@/lib/finance";

const variantMap: Record<
  ProjectStatus,
  "default" | "success" | "warning" | "info"
> = {
  NOT_STARTED: "default",
  IN_PROGRESS: "info",
  COMPLETED: "success",
  ON_HOLD: "warning",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge variant={variantMap[status]}>{PROJECT_STATUS_LABELS[status]}</Badge>
  );
}
