import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { getRepository } from "@/services/api";
import { Activity, Bell, AlertTriangle, CalendarRange, Clock, Wrench } from "lucide-react";

export function ActivityFeed() {
    const { data: events, isLoading, error } = useData(() => getRepository().getRecentEvents());

    const getEventIcon = (type: string) => {
        switch (type) {
            case "conflict_detected": return <AlertTriangle className="h-4 w-4 text-red-500" />;
            case "request_added": return <Bell className="h-4 w-4 text-blue-500" />;
            case "train_delayed": return <Clock className="h-4 w-4 text-amber-500" />;
            case "block_changed": return <CalendarRange className="h-4 w-4 text-indigo-500" />;
            case "maintenance_updated": return <Wrench className="h-4 w-4 text-slate-500" />;
            default: return <Activity className="h-4 w-4 text-slate-500" />;
        }
    };

    const formatTime = (isoDate: string) => {
        const date = new Date(isoDate);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <Card className="flex-1 flex flex-col">
            <CardHeader>
                <div className="flex items-center justify-between gap-2">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-primary" />
                            Recent Activity
                        </CardTitle>
                        <CardDescription>Latest simulated operational events</CardDescription>
                    </div>
                    {events && events.length > 0 && (
                        <span className="rounded-full border border-border bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                            {events.length}
                        </span>
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex-1">
                {isLoading && <div className="text-sm text-slate-500 py-3 text-center">Loading activity...</div>}
                {error && <div className="text-sm text-red-500 py-3 text-center">Failed to load activity</div>}
                {!isLoading && !error && (!events || events.length === 0) && (
                    <div className="text-sm text-slate-500 py-3 text-center">No recent activity.</div>
                )}
                {!isLoading && !error && events && (
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                        {events.map((event) => (
                            <div key={event.id} className="flex gap-3 relative pb-3 last:pb-0">
                                <div className="mt-0.5 shrink-0 bg-slate-100 p-1.5 rounded-full z-10 border border-white">
                                    {getEventIcon(event.type)}
                                </div>

                                <div className="absolute left-[15px] top-8 bottom-0 w-px bg-slate-200 -z-0 last:hidden" />

                                <div>
                                    <div className="text-sm font-medium text-slate-800">{event.message}</div>
                                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                                        <span>{formatTime(event.timestamp)}</span>
                                        <span>·</span>
                                        <span>{event.actor}</span>
                                        {event.sectionId && (
                                            <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.2 rounded text-slate-600">
                                                {event.sectionId}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
