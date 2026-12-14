import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/rmos/PageHeader";
import { DemoBanner } from "@/components/rmos/DemoBanner";
import { useToast } from "@/store/toast";
import { DashboardKpis } from "./DashboardKpis";
import { CorridorOverview } from "./CorridorOverview";
import { DepartmentCoordination } from "./DepartmentCoordination";
import { MaintenanceQueue } from "./MaintenanceQueue";
import { ConflictPanel } from "./ConflictPanel";
import { ActivityFeed } from "./ActivityFeed";
import { FileText, Play } from "lucide-react";

interface DashboardProps {
    /** Shared router navigation; `record` deep-links a specific record
     * (e.g. a corridor section or a department request). */
    onNavigate: (page: string, record?: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
    const { toast } = useToast();

    const headerActions = (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    toast("Opening the report library.", "info");
                    onNavigate("reports");
                }}
            >
                <FileText className="h-4 w-4" />
                View Reports
            </Button>
            <Button
                size="sm"
                onClick={() => {
                    toast("Opening the block planner for the next planning cycle.", "info");
                    onNavigate("planner");
                }}
            >
                <Play className="h-4 w-4" />
                Generate Plan
            </Button>
        </>
    );

    return (
        <div className="flex flex-col gap-3 relative pb-6">
            <PageHeader
                title="Railway Maintenance Operations"
                description="AI-assisted maintenance planning, coordination and block optimization."
                actions={headerActions}
            />

            <DemoBanner />

            <DashboardKpis onNavigate={onNavigate} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
                <div className="lg:col-span-2 flex flex-col">
                    <CorridorOverview onNavigate={onNavigate} />
                </div>
                <div className="lg:col-span-1 flex flex-col">
                    <DepartmentCoordination onNavigate={onNavigate} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 items-stretch">
                <div className="lg:col-span-3 flex flex-col">
                    <MaintenanceQueue />
                </div>
                <div className="lg:col-span-1 flex flex-col gap-3">
                    <ConflictPanel />
                    <ActivityFeed />
                </div>
            </div>
        </div>
    );
}
