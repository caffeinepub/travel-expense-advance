import { RequestStatus } from "../backend";
import { formatStatus } from "../utils/formatters";

interface StatusBadgeProps {
  status: RequestStatus;
}

const statusStyles: Record<RequestStatus, string> = {
  [RequestStatus.pendingApproval]:
    "bg-amber-100 text-amber-800 border border-amber-200",
  [RequestStatus.inReview]:
    "bg-orange-100 text-orange-800 border border-orange-200",
  [RequestStatus.approved]:
    "bg-emerald-100 text-emerald-800 border border-emerald-200",
  [RequestStatus.paid]: "bg-teal-100 text-teal-800 border border-teal-200",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        statusStyles[status] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}
