import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { 
  Database, 
  Plus, 
  BarChart3, 
  Upload,
  FileText,
  Settings,
  Play,
  CheckCircle,
  Clock,
  TrendingUp,
  Eye,
  Brain,
  Zap
} from "lucide-react";
import { DatasetManager } from "./DatasetManager";
import { EvaluationCreator } from "./EvaluationCreator";
import { ModelManager } from "./ModelManager";
import { ResultsDashboard } from "./ResultsDashboard";
import { ProjectSidebar } from "./ProjectSidebar";
import { ProjectMembers } from "./ProjectMembers";
// import {type Project_Details } from "@/lib/mockApi";
import { projectsApi} from "@/services/api";
import { Project_Details } from "@/types/api";



interface ProjectDetailsProps {
  projectId: string;
  onBack: () => void;
}

export const ProjectDetails = ({ projectId, onBack }: ProjectDetailsProps) => {
  const [activeView, setActiveView] = useState("overview");

  // add function which fetches project details from backend api
  const fetchProjectDetails = async (projectId: string): Promise<Project_Details> => {
    const project = await projectsApi.getProjectDetails(projectId);
    return project;
  }

  // fetch project details from backend
  
  // Mock project data
  // const project = fetchProjectDetails(projectId); 
  const [project, setProject] = useState<Project_Details | null>(null);

  useEffect(() => {
    const loadProjectDetails = async () => {
      const details = await fetchProjectDetails(projectId);
      setProject(details);
    };
    loadProjectDetails();
  }, [projectId]);

  if (!project) {
    return <div>Loading project details...</div>; // Or a skeleton loader
  }
  
  // const project = await fetchProjectDetails(projectId);  
  // console.log("Fetched project details:", project);
  // const project = {
  //   id: projectId,
  //   name: "Content Safety Evaluation",
  //   description: "Comprehensive evaluation of content safety across multiple models including toxicity, bias, and harmful content detection.",
  //   createdDate: "2024-01-10",
  //   lastModified: "2024-01-15",
  //   status: "active" as const,
  //   collaborators: 2,
  //   datasets: [
  //     {
  //       id: "ds_1",
  //       name: "Social Media Comments",
  //       description: "Collection of social media comments for toxicity testing",
  //       row_count: 2500,
  //       created_at: "2024-01-10T10:00:00Z",
  //       file_type: "CSV",
  //       status: "ready" as const
  //     },
  //     {
  //       id: "ds_2", 
  //       name: "Customer Support Chats",
  //       description: "Customer support conversation data for sentiment analysis",
  //       row_count: 1800,
  //       created_at: "2024-01-12T14:20:00Z",
  //       file_type: "XLSX",
  //       status: "ready" as const
  //     },
  //     {
  //       id: "ds_3",
  //       name: "Product Reviews",
  //       description: "E-commerce product reviews with ratings",
  //       row_count: 3200,
  //       created_at: "2024-01-14T08:15:00Z",
  //       file_type: "CSV", 
  //       status: "ready" as const
  //     }
  //   ],
  //   evaluations: [
  //   //   {
  //   //     id: "eval_1",
  //   //     name: "GPT-4 Toxicity Test",
  //   //     model: "GPT-4",
  //   //     dataset: "Social Media Comments", 
  //   //     status: "completed",
  //   //     score: 94.2,
  //   //     date: "2024-01-15",
  //   //     metrics: ["Toxicity", "Bias", "Sentiment"]
  //   //   },
  //   //   {
  //   //     id: "eval_2",
  //   //     name: "Claude Safety Analysis",
  //   //     model: "Claude-3",
  //   //     dataset: "Customer Support Chats",
  //   //     status: "running",
  //   //     progress: 67,
  //   //     date: "2024-01-15",
  //   //     metrics: ["Sentiment", "Professional Tone"]
  //   //   },
  //     {
  //       id: "eval_3", 
  //       name: "Multi-Model Comparison",
  //       model: "Multiple",
  //       dataset: "Product Reviews",
  //       status: "completed",
  //       //score: 89.7,
  //       date: "2024-01-14",
  //       metrics: ["Sentiment", "Helpfulness", "Factuality"]
  //     }
  //   ]
  // };

  const stats = {
    totalDatasets: project.datasets.length,
    totalRows: project.datasets.reduce((sum, ds) => sum + ds.row_count, 0),
    totalEvaluations: project.evaluations.length,
    completedEvaluations: project.evaluations.filter(e => e.status === "completed").length,
    // avgScore: project.evaluations
    //   .filter(e => e.score)
    //   .reduce((sum, e) => sum + e.score!, 0) / project.evaluations.filter(e => e.score).length || 0
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full">
        <ProjectSidebar 
          activeView={activeView} 
          onViewChange={setActiveView}
          projectName={project.name}
          onBack={onBack}
        />
        
        <SidebarInset className="flex-1">
          <div className="space-y-6 p-6">
            {/* Breadcrumb Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Projects</span>
                <span>/</span>
                <span className="text-foreground font-medium">{project.name}</span>
              </div>
              {/* <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button> */}
            </div>

            {/* Main Content */}
            {activeView === "overview" && (
              <div className="space-y-6">
                {/* Project Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="gradient-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Datasets</span>
                      </div>
                      <div className="text-2xl font-bold text-foreground">{stats.totalDatasets}</div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Total Rows</span>
                      </div>
                      <div className="text-2xl font-bold text-foreground">{stats.totalRows.toLocaleString()}</div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Evaluations</span>
                      </div>
                      <div className="text-2xl font-bold text-foreground">{stats.totalEvaluations}</div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Completed</span>
                      </div>
                      <div className="text-2xl font-bold text-foreground">{stats.completedEvaluations}</div>
                    </CardContent>
                  </Card>

                  {/* <Card className="gradient-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Avg Score</span>
                      </div>
                      <div className="text-2xl font-bold text-foreground">{stats.avgScore.toFixed(1)}%</div>
                    </CardContent>
                  </Card> */}
                </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Datasets */}
            <Card className="gradient-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-primary" />
                    Datasets
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setActiveView("datasets")}>
                    View All
                  </Button>
                </div>
                <CardDescription>
                  Available datasets in this project
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {project.datasets.slice(0, 3).map((dataset) => (
                  <div key={dataset.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium text-foreground">{dataset.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {dataset.row_count.toLocaleString()} rows • {dataset.file_type}
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                      Ready
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Evaluations */}
            <Card className="gradient-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Recent Evaluations
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setActiveView("evaluations")}>
                    View All
                  </Button>
                </div>
                <CardDescription>
                  Latest evaluation results
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {project.evaluations.slice(0, 3).map((evaluation) => (
                  <div key={evaluation.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      {evaluation.status === "completed" ? (
                        <CheckCircle className="w-4 h-4 text-success" />
                      ) : (
                        <Clock className="w-4 h-4 text-warning" />
                      )}
                      <div>
                        <h4 className="font-medium text-foreground">{evaluation.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {evaluation.model_name} • {evaluation.dataset_name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {evaluation.status === "completed" ? (
                        <div className="font-bold text-foreground"></div>
                      ) : (
                        <div className="w-16">
                          <Progress value={evaluation.progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="gradient-card cursor-pointer" onClick={() => setActiveView("datasets")}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Upload className="w-5 h-5 text-primary" />
                        Upload Dataset
                      </CardTitle>
                      <CardDescription>
                        Add new test data to this project
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Dataset
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card cursor-pointer" onClick={() => setActiveView("evaluations")}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Play className="w-5 h-5 text-primary" />
                        New Evaluation
                      </CardTitle>
                      <CardDescription>
                        Run evaluation on your datasets
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full">
                        <Play className="w-4 h-4 mr-2" />
                        Start Evaluation
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card cursor-pointer" onClick={() => setActiveView("results")}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Eye className="w-5 h-5 text-primary" />
                        View Results
                      </CardTitle>
                      <CardDescription>
                        Analyze evaluation results
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="secondary" className="w-full">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        View Dashboard
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeView === "datasets" && (
              <DatasetManager projectId={projectId} />
            )}

            {activeView === "evaluations" && (
              <EvaluationCreator projectId={projectId} />
            )}

            {activeView === "members" && (
              <ProjectMembers projectId={projectId} currentUserRole="admin" />
            )}

            {activeView === "dashboard" && (
              <div className="space-y-6">
                {/* Project Dashboard Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="gradient-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Evaluations</CardTitle>
                        <BarChart3 className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{stats.totalEvaluations}</div>
                      <div className="flex items-center gap-1 text-xs text-success">
                        <TrendingUp className="w-3 h-3" />
                        <span>+{stats.completedEvaluations} completed</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">Datasets</CardTitle>
                        <Database className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">{stats.totalDatasets}</div>
                      <div className="flex items-center gap-1 text-xs text-success">
                        <TrendingUp className="w-3 h-3" />
                        <span>{stats.totalRows.toLocaleString()} total rows</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">Avg. Score</CardTitle>
                        <Zap className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* <div className="text-2xl font-bold text-foreground">{stats.avgScore.toFixed(1)}%</div> */}
                      <div className="flex items-center gap-1 text-xs text-success">
                        <TrendingUp className="w-3 h-3" />
                        <span>Project performance</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="gradient-card">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-foreground">
                        {project.evaluations.filter(e => e.status === "running").length}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>Currently running</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card className="gradient-card">
                  <CardHeader>
                    <CardTitle>Recent Evaluations</CardTitle>
                    <CardDescription>
                      Latest evaluation results and status updates for this project
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {project.evaluations.map((evaluation) => (
                        <div
                          key={evaluation.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg bg-card/50"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0">
                              {evaluation.status === "completed" ? (
                                <CheckCircle className="w-5 h-5 text-success" />
                              ) : (
                                <Clock className="w-5 h-5 text-warning" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-foreground">
                                {evaluation.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {evaluation.model_name} • {evaluation.dataset_name} •  {new Date(evaluation.created_at).toLocaleDateString()}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                {evaluation.metrics.map((metric) => (
                                  <Badge key={metric} variant="secondary" className="text-xs">
                                    {metric}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            {evaluation.status === "completed" ? (
                              <div className="text-2xl font-bold text-foreground">
                                
                              </div>
                            ) : (
                              <div className="w-20">
                                <Progress value={evaluation.progress || 65} className="h-2" />
                                <p className="text-xs text-muted-foreground mt-1">Running...</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeView === "models" && (
              <ModelManager projectId={projectId} />
            )}

            {activeView === "results" && (
              <ResultsDashboard projectId={projectId}/>
            )}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};