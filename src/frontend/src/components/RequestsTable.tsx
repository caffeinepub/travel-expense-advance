import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdvanceRequest } from "../backend";
import {
  formatCurrency,
  formatDate,
  formatTransport,
  shortId,
} from "../utils/formatters";
import { StatusBadge } from "./StatusBadge";

interface RequestsTableProps {
  requests: AdvanceRequest[];
  isLoading: boolean;
  onView: (request: AdvanceRequest) => void;
}

export function RequestsTable({
  requests,
  isLoading,
  onView,
}: RequestsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-4">
        {["a", "b", "c", "d", "e"].map((k) => (
          <Skeleton key={k} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="py-16 text-center" data-ocid="requests.empty_state">
        <p className="text-muted-foreground text-sm">
          No advance requests found.
        </p>
        <p className="text-muted-foreground text-xs mt-1">
          Submit a new request to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto" data-ocid="requests.table">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Request ID
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Destination
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Hotel Name
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Location
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Transport
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Amount
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Date
            </TableHead>
            <TableHead className="text-xs font-semibold text-muted-foreground">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((req, idx) => (
            <TableRow
              key={req.id}
              className="hover:bg-muted/30 text-sm"
              data-ocid={`requests.item.${idx + 1}`}
            >
              <TableCell className="font-mono text-xs font-medium text-foreground/80">
                #{shortId(req.id)}
              </TableCell>
              <TableCell className="font-medium">{req.destination}</TableCell>
              <TableCell>{req.hotelDetails.hotelName}</TableCell>
              <TableCell className="text-muted-foreground">
                {req.hotelDetails.currentLocation}
              </TableCell>
              <TableCell>{formatTransport(req.transportMode)}</TableCell>
              <TableCell className="font-medium">
                {formatCurrency(req.estimatedAmount)}
              </TableCell>
              <TableCell>
                <StatusBadge status={req.status} />
              </TableCell>
              <TableCell className="text-muted-foreground text-xs">
                {formatDate(req.submittedAt)}
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onView(req)}
                  className="text-teal text-xs font-medium hover:underline"
                  data-ocid={`requests.row.${idx + 1}.button`}
                >
                  View
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
