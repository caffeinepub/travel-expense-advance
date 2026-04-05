import { Skeleton } from "@/components/ui/skeleton";
import { Banknote, CheckCircle, ClipboardList, Clock } from "lucide-react";
import { RequestStatus, type RequestSummary } from "../backend";
import { formatCurrency } from "../utils/formatters";

interface KPICardsProps {
  stats: RequestSummary[];
  isLoading: boolean;
}

const kpiConfig = [
  {
    label: "Active Requests",
    statuses: [RequestStatus.pendingApproval, RequestStatus.inReview],
    icon: ClipboardList,
    iconBg: "bg-teal-50",
    iconColor: "text-teal-600",
  },
  {
    label: "Pending Approval",
    statuses: [RequestStatus.pendingApproval],
    icon: Clock,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    label: "Approved",
    statuses: [RequestStatus.approved],
    icon: CheckCircle,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    label: "Paid",
    statuses: [RequestStatus.paid],
    icon: Banknote,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
];

export function KPICards({ stats, isLoading }: KPICardsProps) {
  const getMetrics = (statuses: RequestStatus[]) => {
    const matching = stats.filter((s) => statuses.includes(s.status));
    const count = matching.reduce((acc, s) => acc + Number(s.count), 0);
    const amount = matching.reduce((acc, s) => acc + s.totalAmount, 0);
    return { count, amount };
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {["a", "b", "c", "d"].map((k) => (
          <div
            key={k}
            className="bg-card rounded-lg border border-border shadow-card p-5"
          >
            <Skeleton className="h-4 w-32 mb-3" />
            <Skeleton className="h-8 w-16 mb-1" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiConfig.map((cfg) => {
        const { count, amount } = getMetrics(cfg.statuses);
        const Icon = cfg.icon;
        return (
          <div
            key={cfg.label}
            className="bg-card rounded-lg border border-border shadow-card p-5 flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                {cfg.label}
              </p>
              <p className="text-2xl font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {formatCurrency(amount)}
              </p>
            </div>
            <div className={`p-2.5 rounded-lg ${cfg.iconBg}`}>
              <Icon className={`w-5 h-5 ${cfg.iconColor}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
