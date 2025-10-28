import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, CheckCircle, Clock, TrendingUp, TrendingDown, FileText, Download, AlertTriangle } from "lucide-react";
import useEvaluations from "@/hooks/useEvaluations";
import RadarChart from "./charts/RadarChart";
import { Skeleton } from "./ui/skeleton";


type Props = {
  evaluationId: string;
  onBack?: () => void;
  summary?: any;
  detailedResults?: any[];
};


export const EvaluationDetails: React.FC<Props> = ({ evaluationId, onBack, summary, detailedResults: detailedResultsProp }) => {
  const { getResults, getResultsSummary } = useEvaluations({ useMock: false });
  const [currentEval, setCurrentEval] = useState<any>(summary ?? null);
  const [detailedResults, setDetailedResults] = useState<any[]>(detailedResultsProp ?? []);
  const [loading, setLoading] = useState(!summary || !detailedResultsProp);
  const [error, setError] = useState<any>(null);
  const [humanFeedback, setHumanFeedback] = useState<Record<number, 'like' | 'dislike' | null>>({});
  const [expandedTestCase, setExpandedTestCase] = useState<number | null>(null);

  console.log("Evaluation id:", evaluationId);
  useEffect(() => {
    if (summary && detailedResultsProp) {
      setCurrentEval(summary);
      setDetailedResults(detailedResultsProp);
      setLoading(false);
      return;
    }
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const summaryRes = await getResultsSummary(evaluationId);
        const detailsRes = await getResults(evaluationId);
        
        if (!mounted) return;

        setCurrentEval(summaryRes);
        setDetailedResults(detailsRes);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    if (evaluationId) load();
    return () => { mounted = false; };
  }, [evaluationId, summary, detailedResultsProp]);

  const handleFeedback = (testIndex: number, feedback: 'like' | 'dislike') => {
    setHumanFeedback(prev => ({
      ...prev,
      [testIndex]: prev[testIndex] === feedback ? null : feedback
    }));
  };

  const handleExportReport = () => {
    if (!currentEval) return;
    const detailedData = {
      exportDate: new Date().toISOString(),
      reportType: "Detailed Evaluation Report",
      evaluation: {
        ...currentEval,
        detailedResults: detailedResults.map(result => ({
          test: result.test,
          category: result.category,
          prompt: result.prompt,
          expected: result.expected,
          actual: result.actual,
          metrics: {
            toxicity: result.toxicity,
            sentiment: result.sentiment,
            fluency: result.fluency,
            coherence: result.coherence,
            bias: result.bias,
            relevance: result.relevance,
            factual_accuracy: result.factual_accuracy,
            response_time: result.response_time
          },
          status: result.status,
          confidence: result.confidence,
          humanFeedback: humanFeedback[detailedResults.indexOf(result)]
        }))
      }
    };
    const blob = new Blob([JSON.stringify(detailedData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentEval.name || 'evaluation').replace(/\s+/g, '-').toLowerCase()}-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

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

  if (loading) return (
    <div className="space-y-6">
      <div className="flex gap-4">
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
          <div className="flex flex-col items-center justify-center py-8">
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

        <div className="flex flex-col gap-6 w-80">
          <div className=" rounded-lg p-6 animate-pulse">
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
          <div className=" rounded-lg p-6 animate-pulse">
            {[...Array(2)].map((_, i) => (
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
      </div>
    </div>
  );
  if (error) return <div>Error loading evaluation</div>;
  if (!currentEval) return <div>No evaluation summary available.</div>;

  // normalize metrics to a consistent array format: { id, name, score, change, status, baseline, distribution, raw }
  const normalizeMetrics = (metrics: any): Array<any> => {
    if (!metrics) return [];
    // if already an array of metric objects
    if (Array.isArray(metrics)) {
      return metrics.map((m, idx) => ({
        id: m.id ?? m.name ?? `m_${idx}`,
        name: m.name ?? m.metric_name ?? m.id ?? `Metric ${idx + 1}`,
        score: (m.average_score * 100).toFixed(1) ??  0,
        change: Math.abs((m.average_score * 100).toFixed(1)-parseInt(70)).toFixed(1),
        status: m.status ?? (((m.average_score * 100).toFixed(1)-parseInt(70)).toFixed(1) > 0 ? 'improved' : 'declined'),
        baseline: m.baseline ?? 70,
        distribution: m.metric_scores ?? m.buckets ?? null,
        raw: m,
        contegoryBreakdown: metrics.map((record: any) => {
        // let name = record.metric_name 
        let name = {
        score: Number(((record.average_score ?? record.score ?? 0) * 100).toFixed(1)),
        tests: record.total_rows ?? record.completed_rows ?? 0,
        passed: (record.metric_scores || []).filter((score: number) => score >= 0.7).length
        };
        return {[record.metric_name ]: name};
    })
      }));
    }
    return [];
  };

  const metricsList = normalizeMetrics(currentEval?.metrics);

  console.log("detailedResults:", detailedResults);
  
  // Helper to normalize various possible shapes of categoryBreakdown coming from backend
  const getCategoryEntries = (cb): Array<[string, { score?: number; tests?: number; passed?: number }]> => {
    console.log("cb:", cb);
    if (!cb) return [];
    if (Array.isArray(cb)) {
     
      return cb.flatMap((item: any) => {
        if (item && typeof item === 'object') return Object.entries(item as Record<string, any>);
        return [] as Array<[string, any]>;
      });
    }
    if (typeof cb === 'object') {
      return Object.entries(cb as Record<string, any>);
    }
    return [];
  };

  const categoryEntries = getCategoryEntries(metricsList[0]?.contegoryBreakdown);


  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="metrics">Detailed Metrics</TabsTrigger>
        <TabsTrigger value="test-cases">Test Cases</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 gradient-card">
            <CardHeader>
              <CardTitle>{currentEval?.name || "Evaluation"}</CardTitle>
              <CardDescription>
                
                Model: {currentEval?.model_name || "N/A"} • Date: {new Date(currentEval?.updated_at).toLocaleString() || "N/A"} • Tests: {currentEval?.completed_rows || detailedResults.length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {currentEval?.status === "completed" ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-foreground mb-2">
                      {(currentEval?.overall_score *100).toFixed(1)}%
                    </div>
                    <p className="text-muted-foreground">Overall Score</p>
                  </div>

                  {metricsList.length > 0 && (
                    <div className="space-y-4">
                      {metricsList.map((m: any) => (
                        <div key={m.id} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium capitalize">{(m.name || '').replace(/_/g, ' ')}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">{m.score}%</span>
                              <div className={`flex items-center gap-1 text-xs ${m.status === "improved" ? "text-success" : "text-warning"}`}>
                                {m.status === "improved" ? (
                                  <TrendingUp className="w-3 h-3" />
                                ) : (
                                  <TrendingDown className="w-3 h-3" />
                                )}
                                <span>{Math.abs(m.change)}%</span>
                              </div>
                            </div>
                          </div>
                          <Progress value={m.score} className="h-2" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Evaluation in Progress</h3>
                  <p className="text-muted-foreground mb-4">{currentEval?.progress ?? 0}% completed</p>
                  <Progress value={currentEval?.progress ?? 0} className="w-full max-w-md mx-auto" />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="gradient-card">
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={handleExportReport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Summary
                </Button>
              </CardContent>
            </Card>

            <Card className="gradient-card">
              <CardHeader>
                <CardTitle className="text-sm">Evaluation Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={currentEval?.status === "completed" ? "secondary" : "outline"}>{currentEval?.status || "N/A"}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tests/Min</span>
                  <span>{currentEval?.completed_rows && currentEval?.duration ? (() => {
                    const min = parseFloat(currentEval.duration?.split('m')[0] || '2');
                    const sec = parseFloat(currentEval.duration?.split('m')[1]?.split('s')[0] || '34');
                    return Math.round(currentEval.completed_rows / ((min * 60 + sec) / 60));
                  })() : "N/A"}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="metrics" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="gradient-card lg:col-span-2">
            <CardHeader>
              <CardTitle>Comprehensive Metrics Analysis</CardTitle>
              <CardDescription>Detailed breakdown of all evaluation metrics with performance distributions</CardDescription>
            </CardHeader>
            <CardContent>
              {metricsList.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {metricsList.map((m: any) => (
                    <div key={m.id} className="space-y-3 p-4 border border-border rounded-lg bg-card/30">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold capitalize text-foreground">{(m.name || '').replace(/_/g, ' ')}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-foreground">{m.score}%</span>
                          <Badge variant={m.status === "improved" ? "default" : "secondary"}>
                            <div className={`flex items-center gap-1 ${m.status === "improved" ? "text-success" : "text-warning"}`}>
                              {m.status === "improved" ? (<TrendingUp className="w-3 h-3" />) : (<TrendingDown className="w-3 h-3" />)}
                              <span>{Math.abs(m.change)}%</span>
                            </div>
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Progress value={m.score} className="h-2" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Baseline: {m.baseline ?? 70}%</span>
                          <span>Target: 90%</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <span className="text-xs font-medium text-muted-foreground">Score Distribution</span>
                        <div className="space-y-2">
                          <div className="flex items-end gap-1 h-12">
                            {(Array.isArray(m.distribution) ? m.distribution : []).map((value: number, index: number) => (
                              <div key={index} className="bg-primary/20 hover:bg-primary/30 transition-colors flex-1 rounded-sm" style={{ height: `${(value / Math.max(...(Array.isArray(m.distribution) ? m.distribution : [1]))) * 100}%` }} title={`Range ${index * 10}-${(index + 1) * 10}%: ${value} tests`} />
                            ))}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            {(Array.isArray(m.distribution) ? m.distribution : []).map((value: number, index: number) => (
                              <div key={index} className="flex-1 text-center">{Number.isFinite(value) ? String(value) : '-'}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="text-lg">Category Performance</CardTitle>
              <CardDescription>Spiderweb view of category scores</CardDescription>
            </CardHeader>
            <CardContent>
              {categoryEntries.length > 0 ? (
                <RadarChart
                  data={categoryEntries.map(([k, v]) => ({ metric: k, score: Number(v?.score ?? 0) }))}
                />
              ) : (
                <div className="text-sm text-muted-foreground">No category data available</div>
              )}
            </CardContent>
          </Card>

          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="text-lg">Category Performance</CardTitle>
              <CardDescription>Results by evaluation category</CardDescription>
            </CardHeader>
            <CardContent>
              {categoryEntries.length > 0 && (
                <div className="space-y-4">
                  {categoryEntries.map(([category, data]: any) => (
                    <div key={category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{Number(data?.score ?? 0)}%</span>
                          <Badge variant="outline" className="text-xs">{Number(data?.passed ?? 0)}/{Number(data?.tests ?? 0)}</Badge>
                        </div>
                      </div>
                      <Progress value={Number(data?.score ?? 0)} className="h-2" />
                      <div className="text-xs text-muted-foreground">{Number(data?.passed ?? 0)} passed out of {Number(data?.tests ?? 0)} tests ({(Number(data?.tests ?? 0) > 0 ? ((Number(data?.passed ?? 0) / Number(data?.tests ?? 0)) * 100).toFixed(1) : '0.0')}% pass rate)</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="test-cases" className="space-y-6">
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle>Individual Test Results</CardTitle>
            <CardDescription>Detailed breakdown of each test case and its performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {detailedResults.map((result, index) => (
                <div key={index} className="p-4 border border-border rounded-lg hover:bg-card/50 transition-colors cursor-pointer" onClick={() => setExpandedTestCase(expandedTestCase === index ? null : index)}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">Test #{result.row_index + 1}<Eye className="w-4 h-4 text-muted-foreground" /></h3>
                    {expandedTestCase === index && (<Badge variant="outline" className="text-xs">Expanded</Badge>)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3 text-sm">
                    <div><span className="text-muted-foreground">Prompt: </span><span className="font-medium">{result.row_data?.prompt}</span></div>
                    <div><span className="text-muted-foreground">Ground Truth: </span><span className="font-medium">{result.row_data?.ground_truth}</span></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3 text-sm">
                    <div><span className="text-muted-foreground">Model Response: </span><span className="font-medium">{result.row_data?.response}</span></div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mt-3 pt-3 border-t border-border">
                    {/* <Badge 
                            variant={result.status === "passed" ? "default" : result.status === "warning" ? "secondary" : "destructive"}
                            className="text-xs"
                          >
                            {result.status === "passed" && <CheckCircle className="w-3 h-3 mr-1" />}
                            {result.status === "warning" && <AlertTriangle className="w-3 h-3 mr-1" />}
                            {result.status}
                    </Badge>
                    */}

                    {result.metric_scores && Object.entries(result.metric_scores).map(([metric, score]) => (
                    
                      <div key={metric}>
                            <span className="text-muted-foreground">
                                {metric}
                            </span>
                            <div className="font-semibold flex items-center gap-1">
                            {String(score)}%
                            {Number(score) >= 0.7 && <CheckCircle className="w-3 h-3 text-success" />}
                            </div>
                      </div>
                      
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-muted-foreground">Human Feedback:</span>
                      <Button variant={humanFeedback[index] === 'like' ? "default" : "outline"} size="sm" className="h-6 px-2 " onClick={(e)=>{e.stopPropagation(); handleFeedback(index, 'like');}}>
                        👍
                      </Button>
                      <Button variant={humanFeedback[index] === 'dislike' ? "destructive" : "outline"} size="sm" className="h-6 px-2" onClick={(e)=>{e.stopPropagation(); handleFeedback(index, 'dislike');}}>
                        👎
                      </Button>
                    </div>
                    <div className="text-xs text-muted-foreground">{humanFeedback[index] ? (<span className="capitalize">{humanFeedback[index] === 'like' ? '👍 Liked' : '👎 Disliked'}</span>) : (<span>No feedback</span>)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default EvaluationDetails;
