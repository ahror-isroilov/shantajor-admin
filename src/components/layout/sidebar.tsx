import { Link, useMatchRoute } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users2,
  Image,
  Bot,
  Shield,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLogoutDialog } from "./logout-dialog";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  superOnly?: boolean;
}

const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/groups", label: "Groups", icon: Users2 },
  { to: "/media", label: "Media", icon: Image, superOnly: true },
  { to: "/bots", label: "Bots", icon: Bot },
  { to: "/users", label: "Users", icon: Shield, superOnly: true },
];

export function Sidebar() {
  const { user, isSuper } = useAuth();
  const matchRoute = useMatchRoute();
  const logoutDialog = useLogoutDialog();

  const visibleItems = navItems.filter((item) => !item.superOnly || isSuper);

  return (
      <>
        <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 z-30">
          <div className="flex flex-col h-full bg-white/60 dark:bg-[#1A1A1E]/95 backdrop-blur-xl border-r border-white/50 dark:border-white/[0.08]">
            {/* Logo */}
            <div className="flex items-center gap-2.5 px-5 h-16 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
                <svg
                    viewBox="0 0 32 32"
                    className="w-5 h-5"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                      d="M16 6C12 10 10 14 10 17a6 6 0 0012 0c0-3-2-7-6-11z"
                      fill="white"
                      opacity="0.95"
                  />
                  <circle cx="14" cy="17" r="1.2" fill="#F97316" />
                  <circle cx="18" cy="17" r="1.2" fill="#F97316" />
                  <path
                      d="M13.5 20.5Q16 22 18.5 20.5"
                      stroke="#F97316"
                      strokeWidth="1"
                      strokeLinecap="round"
                      fill="none"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold tracking-tight font-display">
              Shantajor
            </span>
            </div>

            {/* Nav links */}
            <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
              {visibleItems.map((item) => {
                const isActive =
                    item.to === "/"
                        ? matchRoute({ to: "/", fuzzy: false })
                        : matchRoute({ to: item.to, fuzzy: true });

                return (
                    <Link
                        key={item.to}
                        to={item.to}
                        className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                            isActive
                                ? "bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-400"
                                : "text-text-secondary hover:bg-black/5 dark:hover:bg-white/6 hover:text-text-primary",
                        )}
                    >
                      <item.icon
                          className={cn(
                              "w-[18px] h-[18px] shrink-0",
                              isActive ? "text-primary-500" : "",
                          )}
                      />
                      {item.label}
                    </Link>
                );
              })}
            </nav>

            {/* User + logout */}
            <div className="px-3 py-4 border-t border-border-subtle">
              <div className="flex items-center gap-3 px-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-semibold uppercase">
                  {user?.username.charAt(0) ?? "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-text-primary truncate">
                    {user?.username}
                  </div>
                  <div className="text-[11px] text-text-tertiary">
                    {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}
                  </div>
                </div>
              </div>
              <button
                  onClick={logoutDialog.show}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm text-text-secondary hover:bg-black/5 dark:hover:bg-white/6 hover:text-text-primary transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        <logoutDialog.Dialog />
      </>
  );
}