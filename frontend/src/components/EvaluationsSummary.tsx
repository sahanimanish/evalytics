import React, { useEffect, useState } from "react";
import EvaluationDetails from "./EvaluationDetails";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Filter, Clock, TrendingUp, AlertTriangle, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react";
import useEvaluations from "@/hooks/useEvaluations";
import { Skeleton } from "./ui/skeleton";

type Props = {
  projectId: string;
  onSelectEvaluation: (id: string) => void;
  onBack?: () => void;
};

export const EvaluationsSummary: React.FC<Props> = ({ projectId, onSelectEvaluation, onBack }) => {
  const [evaluationResults, setEvaluationResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [selectedEvaluationId, setSelectedEvaluationId] = useState<string | null>(null);
  const [detailsCache, setDetailsCache] = useState<Record<string, { summary: any; details: any[] }>>({});
  const { getEvaluationsByProject, getResultsSummary, getResults } = useEvaluations({ useMock: false });

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const evaluations = await getEvaluationsByProject(projectId);
        const summaries = await Promise.all(evaluations.map((e: any) => getResultsSummary(e.id)));
        if (!mounted) return;
        const mapped = summaries.map((evaluation: any) => ({
          id: evaluation.id,
          evaluation_id: evaluation.evaluation_id,
          name: evaluation.name,
          model: evaluation.model_name,
          date: evaluation.updated_at ? new Date(evaluation.updated_at).toLocaleString() : '',
          status: evaluation.status,
          overallScore: typeof evaluation.overall_score === "number" && !isNaN(evaluation.overall_score)
            ? Math.round(evaluation.overall_score * 100)
            : 0,
          totalTests: typeof evaluation.completed_rows === "number" ? evaluation.completed_rows : 0,
          total_rows: typeof evaluation.total_rows === "number" ? evaluation.total_rows : 0,
          progress: (typeof evaluation.completed_rows === "number" && typeof evaluation.total_rows === "number" && evaluation.total_rows > 0)
            ? Math.round((evaluation.completed_rows / evaluation.total_rows) * 100)
            : 0,
          duration: "N/A",
          metrics: evaluation.metrics ? evaluation.metrics : null,

        }));
        setEvaluationResults(mapped);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [projectId]);

  // Load details for selected evaluation, cache after first load
  console.log("evaluationResults:", evaluationResults);

  const handleSelectEvaluation = async (id: string) => {
    setSelectedEvaluationId(id);
    if (!detailsCache[id]) {
      setLoading(true);
      try {
        const summary = await getResultsSummary(id);
        const details = await getResults(id);
        setDetailsCache(prev => ({ ...prev, [id]: { summary, details } }));
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBackToSummary = () => {
    setSelectedEvaluationId(null);
    setError(null);
    setLoading(false);
  };

  const handleExportReport = () => {
    const summaryData = {
      exportDate: new Date().toISOString(),
      reportType: "Summary Report",
      totalEvaluations: evaluationResults.length,
      completedEvaluations: evaluationResults.filter(e => e.status === 'completed').length,
      runningEvaluations: evaluationResults.filter(e => e.status === 'running').length,
      evaluations: evaluationResults.map(evaluation => ({
        id: evaluation.id,
        name: evaluation.name,
        model: evaluation.model,
        date: evaluation.date,
        status: evaluation.status,
        overallScore: evaluation.overallScore,
        totalTests: evaluation.totalTests,
        duration: evaluation.duration,
        cost: (evaluation as any).cost || (evaluation as any).estimatedCost || null
      }))
    };
    const blob = new Blob([JSON.stringify(summaryData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluation-summary-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

 



  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
            <Card key={i} className="gradient-card">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-4" />
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}

      </div>
      <div className="rounded-lg p-6 mt-6">
        {[...Array(3)].map((_, i) => (
            <Card key={i} className="gradient-card">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-4" />
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
  if (error) return <div>Error loading data</div>;

  if (selectedEvaluationId) {
    const cached = detailsCache[selectedEvaluationId];
    if (!cached) return <div>Loading details...</div>;
    return (
      <div className="space-y-4">
        <Button
          className="mb-2 flex items-center gap-1 text-muted-foreground hover:text-foreground dark:bg-gray-800 dark:text-gray-200 dark:hover:text-white"
          onClick={handleBackToSummary}
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-xs">Back to summary</span>
        </Button>
        <EvaluationDetails
          evaluationId={selectedEvaluationId}
          onBack={handleBackToSummary}
          summary={cached.summary}
          detailedResults={cached.details}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {typeof onBack === 'function' && (
        <Button   className="mb-2 flex items-center gap-1 
        text-muted-foreground hover:text-foreground dark:bg-gray-800 dark:text-gray-200 dark:hover:text-white" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-xs">Back to summary</span>
        </Button>
      )}
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="gradient-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Evaluations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{evaluationResults.length}</div>
            <div className="flex items-center gap-1 text-xs text-success">
              <TrendingUp className="w-3 h-3" />
              <span>{`+${evaluationResults.length - (evaluationResults.length > 0 ? 1 : 0)} this week`}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Avg. Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{
              evaluationResults.length > 0
                ? (
                    evaluationResults
                      .filter(e => typeof e.overallScore === 'number')
                      .reduce((acc, e) => acc + e.overallScore, 0) /
                    evaluationResults.filter(e => typeof e.overallScore === 'number').length
                  ).toFixed(1)
                : 'N/A'
            }%</div>
            <div className="flex items-center gap-1 text-xs text-success">
              <TrendingUp className="w-3 h-3" />
              <span>{evaluationResults.length > 1 ? `+${((evaluationResults[0]?.overallScore ?? 0) - (evaluationResults[1]?.overallScore ?? 0)).toFixed(1)}% improvement` : '+0% improvement'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Tests Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{
              evaluationResults.length > 0
                ? evaluationResults.reduce((acc, e) => acc + (e.totalTests || 0), 0)
                : 0
            }</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>Last 30 days</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{
              evaluationResults.filter(e => e.status !== 'completed').length
            }</div>
            <div className="flex items-center gap-1 text-xs text-warning">
              <AlertTriangle className="w-3 h-3" />
              <span>{evaluationResults.filter(e => e.status === 'pending').length} pending review</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Evaluations List */}
      <Card className="gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Evaluation Results</CardTitle>
              <CardDescription>Latest model performance evaluations and metrics</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {evaluationResults.map((evaluation) => (
              <div
                key={evaluation.id}
                className="p-4 border border-border rounded-lg bg-card/50 hover:bg-card/70 transition-colors cursor-pointer"
                onClick={() => handleSelectEvaluation(evaluation.evaluation_id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      {evaluation.status === "completed" ? (
                        <CheckCircle className="w-5 h-5 text-success" />
                      ) : (
                        <Clock className="w-5 h-5 text-warning" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{evaluation.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {evaluation.model} • {new Date(evaluation.date).toLocaleString()}
                        
                         • {evaluation.totalTests} tests
                      </p>
                      {evaluation.metrics && Array.isArray(evaluation.metrics) && (
                        <div className="flex items-center gap-2 mt-1">
                          {evaluation.metrics.map((metric: any, idx: number) => (
                            <Badge key={metric.name || idx} variant="secondary" className="text-xs">
                              {(metric.name || metric.metric_name || `Metric ${idx + 1}`).replace(/_/g, " ")}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    {evaluation.status === "completed" ? (
                      <div className="flex flex-col items-end">
                        <div className="text-2xl font-bold text-foreground">
                          {evaluation.overallScore > 0 ? `${evaluation.overallScore}%` : "N/A"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {evaluation.progress > 0 ? `Progress: ${evaluation.progress}%` : "Progress: N/A"}
                        </div>
                      </div>
                    ) : (
                      <div className="w-20">
                        <Progress value={evaluation.progress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">{evaluation.progress}%</p>
                      </div>
                    )}
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExportReport}>
          Export Report
        </Button>
      </div>
    </div>
  );
};

export default EvaluationsSummary;
