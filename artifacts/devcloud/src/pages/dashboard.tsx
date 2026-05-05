import { useGetDashboardStats } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Folder, Server, FileCode, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  return (
    <Layout>
      <div className="p-8 max-w-6xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-2">Welcome to DevCloud Universe. System systems nominal.</p>
        </div>

        {isLoading || !stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Total Projects" 
              value={stats.totalProjects} 
              icon={<Folder className="w-4 h-4 text-primary" />} 
              description={`${stats.activeProjects} active`}
            />
            <StatCard 
              title="Deployments" 
              value={stats.totalDeployments} 
              icon={<Server className="w-4 h-4 text-accent" />} 
              description={`${Math.round((stats.successfulDeployments / Math.max(stats.totalDeployments, 1)) * 100)}% success rate`}
            />
            <StatCard 
              title="Total Files" 
              value={stats.totalFiles} 
              icon={<FileCode className="w-4 h-4 text-muted-foreground" />} 
            />
            <StatCard 
              title="System Status" 
              value="Online" 
              icon={<CheckCircle2 className="w-4 h-4 text-green-500" />} 
              description="All services operational"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading || !stats ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : stats.recentActivity.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">No recent activity detected.</div>
              ) : (
                <div className="space-y-4">
                  {stats.recentActivity.map((act, i) => (
                    <div key={i} className="flex flex-col border-b border-border/50 pb-4 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start">
                        <span className="font-medium text-sm text-primary">{act.projectName}</span>
                        <span className="text-xs text-muted-foreground">{new Date(act.timestamp).toLocaleDateString()}</span>
                      </div>
                      <span className="text-sm mt-1">{act.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon, description }: { title: string, value: string | number, icon: React.ReactNode, description?: string }) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border/50 hover:bg-card hover:border-border transition-colors">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}
