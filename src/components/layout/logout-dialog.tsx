import { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface LogoutDialogProps {
  open: boolean;
  onClose: () => void;
}

function LogoutDialog({ open, onClose }: LogoutDialogProps) {
  const { logout } = useAuth();

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader onClose={onClose}>
        <DialogTitle>Sign out</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <p className="text-sm text-text-secondary">
          Are you sure you want to sign out of the dashboard?
        </p>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={logout}>
          <LogOut className="w-4 h-4" />
          Sign out
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

export function useLogoutDialog() {
  const [open, setOpen] = useState(false);

  return {
    open,
    show: () => setOpen(true),
    close: () => setOpen(false),
    Dialog: () => <LogoutDialog open={open} onClose={() => setOpen(false)} />,
  };
}
