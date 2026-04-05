import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { type AdvanceRequest, RequestStatus } from "../backend";
import { useUpdateRequestStatus } from "../hooks/useQueries";
import {
  formatCurrency,
  formatDate,
  formatStatus,
  formatTransport,
  shortId,
} from "../utils/formatters";
import { StatusBadge } from "./StatusBadge";

interface RequestDetailModalProps {
  request: AdvanceRequest | null;
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
}

export function RequestDetailModal({
  request,
  isAdmin,
  open,
  onClose,
}: RequestDetailModalProps) {
  const updateStatus = useUpdateRequestStatus();
  const [selectedStatus, setSelectedStatus] = useState<RequestStatus | "">("");

  if (!request) return null;

  const handleStatusUpdate = async () => {
    if (!selectedStatus) return;
    try {
      await updateStatus.mutateAsync({
        id: request.id,
        status: selectedStatus,
      });
      toast.success("Status updated successfully");
      onClose();
    } catch (_e) {
      toast.error("Failed to update status");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        data-ocid="request_detail.dialog"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Request Details — #{shortId(request.id)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Current Status</p>
              <div className="mt-1">
                <StatusBadge status={request.status} />
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Submitted</p>
              <p className="text-sm font-medium">
                {formatDate(request.submittedAt)}
              </p>
            </div>
          </div>

          <Separator />

          {/* Trip Info */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Trip Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Employee Name" value={request.employeeName} />
              <DetailRow label="Destination" value={request.destination} />
              <DetailRow
                label="Transport Mode"
                value={formatTransport(request.transportMode)}
              />
              <DetailRow
                label="Estimated Amount"
                value={formatCurrency(request.estimatedAmount)}
              />
              <DetailRow
                label="Trip Start"
                value={formatDate(request.tripStartDate)}
              />
              <DetailRow
                label="Trip End"
                value={formatDate(request.tripEndDate)}
              />
            </div>
            <div className="mt-3">
              <p className="text-xs text-muted-foreground mb-1">Purpose</p>
              <p className="text-sm text-foreground bg-muted rounded-md p-3">
                {request.purpose}
              </p>
            </div>
          </div>

          <Separator />

          {/* Hotel Info */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Hotel Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow
                label="Hotel Name"
                value={request.hotelDetails.hotelName}
              />
              <DetailRow
                label="Current Location"
                value={request.hotelDetails.currentLocation}
              />
              <DetailRow
                label="Room Rent/Night"
                value={formatCurrency(request.hotelDetails.rentPerNight)}
              />
              <DetailRow
                label="Contact Number"
                value={request.hotelDetails.contactNumber}
              />
            </div>
          </div>

          {/* Admin Status Update */}
          {isAdmin && (
            <>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Update Status
                </h3>
                <div className="flex items-center gap-3">
                  <Select
                    value={selectedStatus}
                    onValueChange={(v) => setSelectedStatus(v as RequestStatus)}
                  >
                    <SelectTrigger
                      className="w-52"
                      data-ocid="request_detail.select"
                    >
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(RequestStatus).map((s) => (
                        <SelectItem key={s} value={s}>
                          {formatStatus(s)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleStatusUpdate}
                    disabled={!selectedStatus || updateStatus.isPending}
                    className="bg-navy text-white hover:bg-navy/90"
                    data-ocid="request_detail.save_button"
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Update Status
                  </Button>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={onClose}
              data-ocid="request_detail.close_button"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground mt-0.5">{value}</p>
    </div>
  );
}
