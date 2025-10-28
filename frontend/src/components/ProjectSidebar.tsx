import {
  LayoutDashboard,
  Database,
  PlayCircle,
  Brain,
  BarChart3,
  Eye,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

interface ProjectSidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  projectName: string;
  onBack: () => void;
}

const menuItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "dashboard", label: "Dashboard", icon: Eye },
  { id: "datasets", label: "Datasets", icon: Database },
  { id: "evaluations", label: "Evaluations", icon: PlayCircle },
  { id: "models", label: "Models", icon: Brain },
  { id: "results", label: "Results", icon: BarChart3 },
  { id: "members", label: "Members", icon: Users },
];

export function ProjectSidebar({ activeView, onViewChange, projectName, onBack }: ProjectSidebarProps) {
  const { open, toggleSidebar } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="bg-background border-r">
      <SidebarHeader className="border-b pb-4">
        <div className="flex items-center justify-between px-2">
          {open ? (
            <>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-foreground">Evalytics</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted mx-auto"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {open && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="w-full justify-start mb-4 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        )}

        <SidebarGroup>
          {open && (
            <div className="px-2 mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {projectName}
              </p>
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu >
              {menuItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <SidebarMenuItem key={item.id} >
                    <SidebarMenuButton
                      onClick={() => onViewChange(item.id)}
                      isActive={isActive}
                      tooltip={!open ? item.label : undefined}
                      className={`
                        ${isActive 
                          ? 'bg-muted text-foreground hover:bg-muted/80' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                        }
                        transition-all duration-200 
                      `}
                    >
                      <item.icon className="h-4 w-4" />
                      {open && <span>{item.label}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t mt-auto">
        <div className="flex items-center">
          {open ? (
            <div className="text-xs text-muted-foreground px-2">
              <p className="font-medium text-foreground mb-1">Project Workspace</p>
              <p className="truncate">{projectName}</p>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto">
              <Brain className="w-4 h-4 text-primary-foreground" />
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
