import { RequestStatus, TransportMode } from "../backend";

export function formatDate(timestamp: bigint | number): string {
  const ms = typeof timestamp === "bigint" ? Number(timestamp) : timestamp;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(ms));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatStatus(status: RequestStatus): string {
  const map: Record<RequestStatus, string> = {
    [RequestStatus.pendingApproval]: "Pending Approval",
    [RequestStatus.inReview]: "In Review",
    [RequestStatus.approved]: "Approved",
    [RequestStatus.paid]: "Paid",
  };
  return map[status] ?? status;
}

export function formatTransport(mode: TransportMode): string {
  const map: Record<TransportMode, string> = {
    [TransportMode.bus]: "Bus",
    [TransportMode.cab]: "Cab",
    [TransportMode.train]: "Train",
    [TransportMode.auto]: "Auto",
    [TransportMode.other]: "Other",
  };
  return map[mode] ?? mode;
}

export function shortId(id: string): string {
  return id.substring(0, 8).toUpperCase();
}

export function dateToTimestamp(dateString: string): bigint {
  return BigInt(new Date(dateString).getTime());
}

export function timestampToDateInput(timestamp: bigint): string {
  const ms = Number(timestamp);
  const d = new Date(ms);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
