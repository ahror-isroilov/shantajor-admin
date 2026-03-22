import {createFileRoute, Link} from "@tanstack/react-router";
import {useState} from "react";
import {formatDistanceToNow} from "date-fns";
import {
    ArrowLeft,
    Power,
    PowerOff,
    Zap,
    Users2,
    Settings,
    Scroll,
    User,
} from "lucide-react";
import {Card, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {PageHeader} from "@/components/ui/page-header";
import {Skeleton} from "@/components/ui/skeleton";
import {EmptyState} from "@/components/ui/empty-state";
import {MoodBadge, GroupConfigForm, DirectiveList, MemberList} from "@/components/groups";
import {
    useGroupDetail,
    useGroupConfig,
    useUpdateGroupConfig,
    useGroupMood,
    useGroupDirectives,
    useInfiniteGroupMembers,
    useToggleGroupStatus,
} from "@/hooks";
import {cn} from "@/lib/utils";
import type {UpdateGroupConfig} from "@/lib/types";
import {useHaptics} from "@/hooks/use-haptics.ts";

export const Route = createFileRoute("/_authenticated/groups/$groupId")({
    component: GroupDetailPage,
});

type TabId = "config" | "directives" | "members";

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
    {id: "config", label: "Config", icon: Settings},
    {id: "directives", label: "Directives", icon: Scroll},
    {id: "members", label: "Members", icon: User},
];

function GroupDetailPage() {
    const {groupId: groupIdStr} = Route.useParams();
    const groupId = Number(groupIdStr);

    const [activeTab, setActiveTab] = useState<TabId>("config");

    const {data: group, isLoading: loadingGroup} = useGroupDetail(groupId);
    const {data: config, isLoading: loadingConfig} = useGroupConfig(groupId);
    const {data: mood, isLoading: loadingMood} = useGroupMood(groupId);
    const {data: directives, isLoading: loadingDirectives} = useGroupDirectives(groupId);
    const membersQuery = useInfiniteGroupMembers(groupId);
    const updateConfig = useUpdateGroupConfig(groupId);
    const toggleStatus = useToggleGroupStatus(groupId);
    const {impact} = useHaptics();

    const handleConfigSubmit = (data: UpdateGroupConfig) => {
        updateConfig.mutate(data);
    };

    if (loadingGroup) {
        return (
            <div className="space-y-4 animate-in">
                <Skeleton className="h-8 w-48"/>
                <Skeleton className="h-4 w-32"/>
                <Skeleton className="h-64 w-full rounded-2xl"/>
            </div>
        );
    }

    if (!group) {
        return (
            <EmptyState
                icon={<Users2 className="w-6 h-6"/>}
                title="Group not found"
                description="This group doesn't exist or you don't have access"
            />
        );
    }

    const energyPercent = Math.max(0, Math.min(100, group.energy));
    const energyColor =
        energyPercent >= 60
            ? "bg-success"
            : energyPercent >= 30
                ? "bg-warning"
                : "bg-danger";

    return (
        <div className="animate-in">
            {/* Back nav */}
            <div className="mb-4">
                <Link to="/groups">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4"/>
                        Back to groups
                    </Button>
                </Link>
            </div>

            {/* Header */}
            <PageHeader
                title={group.title}
                description={`ID: ${group.groupId}`}
                action={
                    <Button
                        variant={group.active ? "danger" : "secondary"}
                        size="sm"
                        onClick={() => toggleStatus.mutate(!group.active)}
                        loading={toggleStatus.isPending}
                    >
                        {group.active ? (
                            <>
                                <PowerOff className="w-4 h-4"/> Deactivate
                            </>
                        ) : (
                            <>
                                <Power className="w-4 h-4"/> Activate
                            </>
                        )}
                    </Button>
                }
            />

            {/* Status row */}
            <div className="flex items-center gap-2 mb-5 flex-wrap">
                <Badge variant={group.active ? "success" : "neutral"} dot>
                    {group.active ? "Active" : "Inactive"}
                </Badge>
                <MoodBadge mood={group.currentMood}/>
                <Badge variant="default">
                    {group.memberCount} member{group.memberCount !== 1 ? "s" : ""}
                </Badge>
                {group.lastActiveAt && (
                    <span className="text-[11px] text-text-tertiary">
            Active{" "}
                        {formatDistanceToNow(new Date(group.lastActiveAt), {
                            addSuffix: true,
                        })}
          </span>
                )}
            </div>

            {/* Tab bar — pill style, more rounded */}
            <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-6 animate-in stagger-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            impact();
                            setActiveTab(tab.id);
                        }}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-sm font-medium transition-all duration-200",
                            activeTab === tab.id
                                ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                : "text-text-tertiary hover:text-text-secondary",
                        )}
                    >
                        <tab.icon className="w-4 h-4"/>
                        <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <div className="animate-in">
                {activeTab === "config" && (
                    <div className="space-y-6">
                        {/* Mood panel inside config tab */}
                        <Card>
                            <CardTitle className="mb-3">Bot Mood</CardTitle>
                            {loadingMood ? (
                                <div className="space-y-3">
                                    <Skeleton className="h-6 w-32"/>
                                    <Skeleton className="h-3 w-full"/>
                                </div>
                            ) : mood ? (
                                <div>
                                    <div className="flex items-center gap-3 mb-3">
                                        <MoodBadge mood={mood.mood}/>
                                        <div className="flex items-center gap-1.5 text-sm">
                                            <Zap className="w-3.5 h-3.5 text-primary-400"/>
                                            <span className="font-semibold text-text-primary">
                        {mood.energy}
                      </span>
                                            <span className="text-text-tertiary">/100</span>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <div className="h-2 rounded-full bg-black/[0.04] dark:bg-white/[0.08] overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-700",
                                                    energyColor,
                                                )}
                                                style={{width: `${energyPercent}%`}}
                                            />
                                        </div>
                                    </div>

                                    {mood.reason && (
                                        <p className="text-xs text-text-secondary italic">
                                            "{mood.reason}"
                                        </p>
                                    )}
                                    <p className="text-[10px] text-text-tertiary mt-2">
                                        Updated{" "}
                                        {formatDistanceToNow(new Date(mood.updatedAt), {
                                            addSuffix: true,
                                        })}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-text-tertiary">No mood data</p>
                            )}
                        </Card>

                        {/* Config form */}
                        <GroupConfigForm
                            config={config}
                            isLoading={loadingConfig}
                            onSubmit={handleConfigSubmit}
                            saving={updateConfig.isPending}
                        />
                    </div>
                )}

                {activeTab === "directives" && (
                    <DirectiveList
                        directives={directives}
                        isLoading={loadingDirectives}
                    />
                )}

                {activeTab === "members" && (
                    <MemberList query={membersQuery}/>
                )}
            </div>
        </div>
    );
}