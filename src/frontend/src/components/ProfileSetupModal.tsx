import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

interface ProfileSetupModalProps {
  open: boolean;
  onComplete: (name: string) => void;
}

export function ProfileSetupModal({
  open,
  onComplete,
}: ProfileSetupModalProps) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const saveProfile = useSaveUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Please enter your name");
      return;
    }
    try {
      await saveProfile.mutateAsync({ name: name.trim() });
      toast.success("Profile saved!");
      onComplete(name.trim());
    } catch (_err) {
      toast.error("Failed to save profile");
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-sm"
        data-ocid="profile_setup.dialog"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-teal/10 rounded-full">
              <UserCircle className="w-8 h-8 text-teal" />
            </div>
          </div>
          <DialogTitle className="text-center text-lg font-semibold">
            Welcome to TravelPay
          </DialogTitle>
          <DialogDescription className="text-center text-sm">
            Please enter your name to continue
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label htmlFor="profile-name" className="text-sm font-medium">
              Your Full Name
            </Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
              placeholder="e.g. Rahul Sharma"
              autoFocus
              data-ocid="profile_setup.input"
            />
            {nameError && (
              <p
                className="text-xs text-destructive"
                data-ocid="profile_setup.error_state"
              >
                {nameError}
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={saveProfile.isPending}
            className="w-full bg-navy text-white hover:bg-navy/90"
            data-ocid="profile_setup.submit_button"
          >
            {saveProfile.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Get Started"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
