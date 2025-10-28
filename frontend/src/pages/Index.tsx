import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Brain, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ProjectManager } from "@/components/ProjectManager";
import { ProjectDetails } from "@/components/ProjectDetails";

const Index = () => {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  if (selectedProject) {
    return (
      <ProjectDetails 
        projectId={selectedProject} 
        onBack={() => setSelectedProject(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Evalytics</h1>
                <p className="text-sm text-muted-foreground">LLM Evaluation Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {/* <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button> */}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <ProjectManager onProjectSelect={setSelectedProject} />
      </div>
    </div>
  );
};

export default Index;