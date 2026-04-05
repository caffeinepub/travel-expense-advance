import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TransportMode } from "../backend";
import { useSubmitRequest } from "../hooks/useQueries";
import { dateToTimestamp } from "../utils/formatters";

interface RequestFormProps {
  defaultEmployeeName?: string;
  onSuccess?: () => void;
}

const transportOptions = [
  { value: TransportMode.bus, label: "Bus" },
  { value: TransportMode.auto, label: "Auto" },
  { value: TransportMode.cab, label: "Cab" },
  { value: TransportMode.train, label: "Train" },
  { value: TransportMode.other, label: "Other" },
];

export function RequestForm({
  defaultEmployeeName = "",
  onSuccess,
}: RequestFormProps) {
  const submit = useSubmitRequest();

  const [form, setForm] = useState({
    employeeName: defaultEmployeeName,
    destination: "",
    transportMode: TransportMode.bus as TransportMode,
    hotelName: "",
    rentPerNight: "",
    currentLocation: "",
    contactNumber: "",
    estimatedAmount: "",
    tripStartDate: "",
    tripEndDate: "",
    purpose: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.employeeName.trim())
      errs.employeeName = "Employee name is required";
    if (!form.destination.trim()) errs.destination = "Destination is required";
    if (!form.hotelName.trim()) errs.hotelName = "Hotel name is required";
    if (!form.currentLocation.trim())
      errs.currentLocation = "Current location is required";
    if (!form.contactNumber.trim())
      errs.contactNumber = "Contact number is required";
    if (
      !form.rentPerNight ||
      Number.isNaN(Number(form.rentPerNight)) ||
      Number(form.rentPerNight) <= 0
    )
      errs.rentPerNight = "Valid rent per night is required";
    if (
      !form.estimatedAmount ||
      Number.isNaN(Number(form.estimatedAmount)) ||
      Number(form.estimatedAmount) <= 0
    )
      errs.estimatedAmount = "Valid estimated amount is required";
    if (!form.tripStartDate) errs.tripStartDate = "Trip start date is required";
    if (!form.tripEndDate) errs.tripEndDate = "Trip end date is required";
    if (
      form.tripStartDate &&
      form.tripEndDate &&
      form.tripEndDate < form.tripStartDate
    )
      errs.tripEndDate = "End date must be after start date";
    if (!form.purpose.trim()) errs.purpose = "Purpose is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await submit.mutateAsync({
        employeeName: form.employeeName.trim(),
        destination: form.destination.trim(),
        transportMode: form.transportMode,
        hotelDetails: {
          hotelName: form.hotelName.trim(),
          rentPerNight: Number(form.rentPerNight),
          currentLocation: form.currentLocation.trim(),
          contactNumber: form.contactNumber.trim(),
        },
        estimatedAmount: Number(form.estimatedAmount),
        tripStartDate: dateToTimestamp(form.tripStartDate),
        tripEndDate: dateToTimestamp(form.tripEndDate),
        purpose: form.purpose.trim(),
      });
      toast.success("Request submitted successfully!");
      setForm({
        employeeName: defaultEmployeeName,
        destination: "",
        transportMode: TransportMode.bus,
        hotelName: "",
        rentPerNight: "",
        currentLocation: "",
        contactNumber: "",
        estimatedAmount: "",
        tripStartDate: "",
        tripEndDate: "",
        purpose: "",
      });
      onSuccess?.();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit request";
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Employee Name */}
      <div className="space-y-1">
        <Label
          htmlFor="employeeName"
          className="text-xs font-medium text-foreground"
        >
          Employee Name *
        </Label>
        <Input
          id="employeeName"
          value={form.employeeName}
          onChange={(e) => updateField("employeeName", e.target.value)}
          placeholder="Enter your full name"
          className="text-sm"
          data-ocid="request_form.input"
        />
        {errors.employeeName && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.error_state"
          >
            {errors.employeeName}
          </p>
        )}
      </div>

      {/* Destination */}
      <div className="space-y-1">
        <Label
          htmlFor="destination"
          className="text-xs font-medium text-foreground"
        >
          Place Name (Destination) *
        </Label>
        <Input
          id="destination"
          value={form.destination}
          onChange={(e) => updateField("destination", e.target.value)}
          placeholder="e.g. Mumbai, Delhi"
          className="text-sm"
          data-ocid="request_form.destination.input"
        />
        {errors.destination && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.destination.error_state"
          >
            {errors.destination}
          </p>
        )}
      </div>

      {/* Transport Mode */}
      <div className="space-y-1">
        <Label className="text-xs font-medium text-foreground">
          Transport Mode *
        </Label>
        <Select
          value={form.transportMode}
          onValueChange={(v) => updateField("transportMode", v)}
        >
          <SelectTrigger className="text-sm" data-ocid="request_form.select">
            <SelectValue placeholder="Select transport" />
          </SelectTrigger>
          <SelectContent>
            {transportOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Hotel Name */}
      <div className="space-y-1">
        <Label
          htmlFor="hotelName"
          className="text-xs font-medium text-foreground"
        >
          Hotel Name *
        </Label>
        <Input
          id="hotelName"
          value={form.hotelName}
          onChange={(e) => updateField("hotelName", e.target.value)}
          placeholder="e.g. Taj Hotel"
          className="text-sm"
          data-ocid="request_form.hotel_name.input"
        />
        {errors.hotelName && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.hotel_name.error_state"
          >
            {errors.hotelName}
          </p>
        )}
      </div>

      {/* Room Rent */}
      <div className="space-y-1">
        <Label
          htmlFor="rentPerNight"
          className="text-xs font-medium text-foreground"
        >
          Room Rent Per Night (₹) *
        </Label>
        <Input
          id="rentPerNight"
          type="number"
          min="0"
          value={form.rentPerNight}
          onChange={(e) => updateField("rentPerNight", e.target.value)}
          placeholder="e.g. 2500"
          className="text-sm"
          data-ocid="request_form.rent.input"
        />
        {errors.rentPerNight && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.rent.error_state"
          >
            {errors.rentPerNight}
          </p>
        )}
      </div>

      {/* Current Location */}
      <div className="space-y-1">
        <Label
          htmlFor="currentLocation"
          className="text-xs font-medium text-foreground"
        >
          Current Location *
        </Label>
        <Input
          id="currentLocation"
          value={form.currentLocation}
          onChange={(e) => updateField("currentLocation", e.target.value)}
          placeholder="e.g. Bangalore"
          className="text-sm"
          data-ocid="request_form.location.input"
        />
        {errors.currentLocation && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.location.error_state"
          >
            {errors.currentLocation}
          </p>
        )}
      </div>

      {/* Contact Number */}
      <div className="space-y-1">
        <Label
          htmlFor="contactNumber"
          className="text-xs font-medium text-foreground"
        >
          Contact Number *
        </Label>
        <Input
          id="contactNumber"
          type="tel"
          value={form.contactNumber}
          onChange={(e) => updateField("contactNumber", e.target.value)}
          placeholder="e.g. +91 98765 43210"
          className="text-sm"
          data-ocid="request_form.contact.input"
        />
        {errors.contactNumber && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.contact.error_state"
          >
            {errors.contactNumber}
          </p>
        )}
      </div>

      {/* Estimated Total Amount */}
      <div className="space-y-1">
        <Label
          htmlFor="estimatedAmount"
          className="text-xs font-medium text-foreground"
        >
          Estimated Total Amount (₹) *
        </Label>
        <Input
          id="estimatedAmount"
          type="number"
          min="0"
          value={form.estimatedAmount}
          onChange={(e) => updateField("estimatedAmount", e.target.value)}
          placeholder="e.g. 15000"
          className="text-sm"
          data-ocid="request_form.amount.input"
        />
        {errors.estimatedAmount && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.amount.error_state"
          >
            {errors.estimatedAmount}
          </p>
        )}
      </div>

      {/* Trip Dates */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label
            htmlFor="tripStartDate"
            className="text-xs font-medium text-foreground"
          >
            Trip Start Date *
          </Label>
          <Input
            id="tripStartDate"
            type="date"
            value={form.tripStartDate}
            onChange={(e) => updateField("tripStartDate", e.target.value)}
            className="text-sm"
            data-ocid="request_form.start_date.input"
          />
          {errors.tripStartDate && (
            <p
              className="text-xs text-destructive"
              data-ocid="request_form.start_date.error_state"
            >
              {errors.tripStartDate}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label
            htmlFor="tripEndDate"
            className="text-xs font-medium text-foreground"
          >
            Trip End Date *
          </Label>
          <Input
            id="tripEndDate"
            type="date"
            value={form.tripEndDate}
            onChange={(e) => updateField("tripEndDate", e.target.value)}
            className="text-sm"
            data-ocid="request_form.end_date.input"
          />
          {errors.tripEndDate && (
            <p
              className="text-xs text-destructive"
              data-ocid="request_form.end_date.error_state"
            >
              {errors.tripEndDate}
            </p>
          )}
        </div>
      </div>

      {/* Purpose */}
      <div className="space-y-1">
        <Label
          htmlFor="purpose"
          className="text-xs font-medium text-foreground"
        >
          Purpose *
        </Label>
        <Textarea
          id="purpose"
          value={form.purpose}
          onChange={(e) => updateField("purpose", e.target.value)}
          placeholder="Describe the purpose of this trip..."
          rows={3}
          className="text-sm resize-none"
          data-ocid="request_form.textarea"
        />
        {errors.purpose && (
          <p
            className="text-xs text-destructive"
            data-ocid="request_form.purpose.error_state"
          >
            {errors.purpose}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={submit.isPending}
        className="w-full bg-navy text-white hover:bg-navy/90 font-medium"
        data-ocid="request_form.submit_button"
      >
        {submit.isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Submitting...
          </>
        ) : (
          "Submit Request"
        )}
      </Button>
    </form>
  );
}
