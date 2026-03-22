import {createFileRoute, Link} from "@tanstack/react-router";
import {
    Users2,
    Zap,
    Bot,
    Scroll,
    Radio,
    Network,
    ArrowRight,
    Moon,
} from "lucide-react";
import {PageHeader} from "@/components/ui/page-header";
import {Card, CardTitle} from "@/components/ui/card";
import {SkeletonStatCard, Skeleton} from "@/components/ui/skeleton";
import {StatCard, MoodChart} from "@/components/dashboard";
import {useAnalyticsSummary} from "@/hooks";
import {useAuth} from "@/lib/auth";
import {useHaptics} from "@/hooks/use-haptics.ts";

export const Route = createFileRoute("/_authenticated/groups/")({
    component: DashboardPage,
});

function DashboardPage() {
    const {user} = useAuth();
    const {data, isLoading} = useAnalyticsSummary();

    const greeting = getGreeting();

    return (
        <div className="animate-in">
            <PageHeader
                title={`${greeting}, ${user?.username ?? "Admin"}`}
                description="Here's what's happening across your platform"
            />

            {/* Stat cards */}
            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                    <SkeletonStatCard/>
                    <SkeletonStatCard/>
                    <SkeletonStatCard/>
                    <SkeletonStatCard/>
                    <SkeletonStatCard/>
                    <SkeletonStatCard/>
                </div>
            ) : data ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                    <div className="animate-in stagger-1">
                        <StatCard
                            icon={<Users2 className="w-5 h-5"/>}
                            label="Total Groups"
                            value={data.totalGroups}
                        />
                    </div>
                    <div className="animate-in stagger-2">
                        <StatCard
                            icon={<Radio className="w-5 h-5"/>}
                            label="Active Groups"
                            value={data.activeGroups}
                            iconColor="text-success"
                        />
                    </div>
                    <div className="animate-in stagger-3">
                        <StatCard
                            icon={<Zap className="w-5 h-5"/>}
                            label="Total Members"
                            value={data.totalMembers}
                            iconColor="text-warning"
                        />
                    </div>
                    <div className="animate-in stagger-4">
                        <StatCard
                            icon={<Scroll className="w-5 h-5"/>}
                            label="Active Directives"
                            value={data.activeDirectives}
                            iconColor="text-info"
                        />
                    </div>
                    <div className="animate-in stagger-5">
                        <StatCard
                            icon={<Bot className="w-5 h-5"/>}
                            label="Registered Bots"
                            value={data.registeredBots}
                            iconColor="text-primary-500"
                        />
                    </div>
                    <div className="animate-in stagger-6">
                        <StatCard
                            icon={<Network className="w-5 h-5"/>}
                            label="Assigned Bots"
                            value={data.assignedBots}
                            iconColor="text-primary-300"
                        />
                    </div>
                </div>
            ) : null}

            {/* Mood chart */}
            {isLoading ? (
                <div className="mb-6">
                    <Card>
                        <Skeleton className="h-5 w-40 mb-5"/>
                        <div className="space-y-3">
                            <Skeleton className="h-6 w-full"/>
                            <Skeleton className="h-6 w-4/5"/>
                            <Skeleton className="h-6 w-3/5"/>
                            <Skeleton className="h-6 w-2/5"/>
                        </div>
                    </Card>
                </div>
            ) : data ? (
                <div className="mb-6 animate-in stagger-6">
                    <MoodChart distribution={data.moodDistribution}/>
                </div>
            ) : null}

            {/* Quick links */}
            <div className="animate-in stagger-6">
                <Card>
                    <CardTitle className="mb-4">Quick Actions</CardTitle>
                    <div className="space-y-1">
                        <QuickLink to="/groups" label="Manage Groups" icon={<Users2 className="w-4 h-4"/>}/>
                        <QuickLink to="/bots" label="Manage Bots" icon={<Bot className="w-4 h-4"/>}/>
                        <QuickLink to="/bots/new" label="Register New Bot" icon={<Bot className="w-4 h-4"/>}/>
                        <QuickLink to="/theme" label="Choose theme" icon={<Moon className="w-4 h-4"/>}/>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function QuickLink({
                       to,
                       label,
                       icon,
                   }: {

    to: string;
    label: string;
    icon: React.ReactNode;
}) {
    const {selection} = useHaptics();
    return (
        <Link
            onClick={() => selection()}
            to={to}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors group"
        >
            <div
                className="flex items-center gap-3 text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                <span className="text-primary-400">{icon}</span>
                {label}
            </div>
            <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-text-secondary transition-colors"/>
        </Link>
    );
}

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
}