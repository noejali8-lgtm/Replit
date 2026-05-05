import { Link, useLocation } from "wouter";
import { Terminal, LayoutDashboard, FolderKanban, Plus, Layers, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  hideSidebar?: boolean;
}

export function Layout({ children, hideSidebar = false }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: FolderKanban, label: "Projects", href: "/projects" },
    { icon: Plus, label: "New Project", href: "/new-project" },
  ];

  return (
    <div className="min-h-screen w-full flex bg-background text-foreground overflow-hidden">
      {!hideSidebar && (
        <aside className="w-64 flex flex-col border-r border-border bg-sidebar shrink-0">
          <div className="h-14 flex items-center px-4 border-b border-border gap-2 text-primary">
            <Terminal className="w-5 h-5" />
            <span className="font-bold tracking-wide">DevCloud</span>
          </div>
          
          <nav className="flex-1 py-4 px-2 space-y-1">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  location === item.href 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 px-3 py-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground cursor-pointer rounded-md hover:bg-sidebar-accent">
              <Settings className="w-4 h-4" />
              Settings
            </div>
          </div>
        </aside>
      )}
      
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-auto relative">
        {children}
      </main>
    </div>
  );
}
