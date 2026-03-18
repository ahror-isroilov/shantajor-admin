import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useLogoutDialog } from "./logout-dialog";

export function MobileHeader() {
  const { user } = useAuth();
  const logoutDialog = useLogoutDialog();

  return (
    <>
      <header className="lg:hidden sticky top-0 z-30 bg-surface/80 backdrop-blur-lg border-b border-border-subtle">
        <div className="flex items-center justify-between px-4 h-14 max-w-[640px] mx-auto">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0">
              <img src="/login-avatar.jpg" alt="Shantajor" className="w-full h-full object-cover" draggable={false} />
            </div>
            <span className="text-sm font-semibold tracking-tight font-display">
              Shantajor
            </span>
          </div>

          {/* User */}
          <DropdownMenu
            trigger={
              <button className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-semibold uppercase focus-ring">
                {user?.username.charAt(0) ?? "?"}
              </button>
            }
          >
            <div className="px-3 py-2 border-b border-border-subtle">
              <div className="text-sm font-medium text-text-primary">
                {user?.username}
              </div>
              <div className="text-[11px] text-text-tertiary">
                {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}
              </div>
            </div>
            <DropdownMenuItem onClick={logoutDialog.show}>
              <LogOut className="w-4 h-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenu>
        </div>
      </header>

      <logoutDialog.Dialog />
    </>
  );
}
