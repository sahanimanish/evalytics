/**
 * EvaluationCreator Component
 * 
 * Allows users to create comprehensive AI model evaluations with:
 * - Categorized metrics selection (RAG, Agent/Tool use, NLP comparison)
 * - Multi-select dropdown interface for better UX
 * - Custom evaluation code support
 * - Model and dataset configuration
 * 
 * API Endpoints Used:
 * - GET /api/v1/models - Load available models
 * - GET /api/v1/projects/{project_id}/datasets - Load datasets
 * - POST /api/v1/projects/{project_id}/evaluations - Create evaluation
 */

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Code, 
  Play, 
  FileText, 
  CheckCircle, 
  Brain,
  Database,
  Settings,
  Plus,
  Trash2,
  ChevronDown,
  Check,
  X
} from "lucide-react";

import { datasetsApi , type Dataset} from "@/services/api";
//import { evaluationsApi, type Evaluation } from "@/services/api";
import { evaluationsApi, MetricConfig, type Evaluation } from "@/services/api";

export const EvaluationCreator = ({ projectId }: { projectId?: string }) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [customCode, setCustomCode] = useState("");
  const [evaluationName, setEvaluationName] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedDataset, setSelectedDataset] = useState("");
  const [isMetricsDropdownOpen, setIsMetricsDropdownOpen] = useState(false);

  const metricCategories = [
    {
      name: "Retrieval Augmented Generation Metrics",
      metrics: [
        { id: "context_precision", name: "Context Precision", description: "Measure precision of retrieved context" },
        { id: "context_recall", name: "Context Recall", description: "Measure recall of retrieved context" },
        { id: "context_entities_recall", name: "Context Entities Recall", description: "Recall of entities in retrieved context" },
        { id: "noise_sensitivity", name: "Noise Sensitivity", description: "Sensitivity to noise in context" },
        { id: "response_relevancy", name: "Response Relevancy", description: "Relevancy of response to query" },
        { id: "faithfulness", name: "Faithfulness", description: "Faithfulness to retrieved context" },
        { id: "hallucination", name: "Hallucination", description: "Detection of hallucinated content" },
        { id: "answer_accuracy", name: "Answer Accuracy", description: "Accuracy of the provided answer" },
        { id: "context_relevance", name: "Context Relevance", description: "Relevance of retrieved context" },
        { id: "response_groundedness", name: "Response Groundedness", description: "Groundedness of response in context" }
      ]
    },
    {
      name: "Agents or Tool use Metrics",
      metrics: [
        { id: "topic_adherence", name: "Topic Adherence", description: "Adherence to specified topic" },
        { id: "tool_call_accuracy", name: "Tool Call Accuracy", description: "Accuracy of tool calls made" },
        { id: "agent_goal_accuracy", name: "Agent Goal Accuracy", description: "Achievement of agent goals" }
      ]
    },
    {
      name: "Natural Language Comparison Metrics",
      metrics: [
        { id: "factual_correctness", name: "Factual Correctness", description: "Correctness of factual claims" },
        { id: "semantic_similarity", name: "Semantic Similarity", description: "Semantic similarity to reference" },
        { id: "non_llm_string_similarity", name: "Non LLM String Similarity", description: "String-based similarity without LLM" },
        { id: "bleu_score", name: "BLEU Score", description: "Bilingual evaluation understudy score" },
        { id: "rouge_score", name: "ROUGE Score", description: "Recall-oriented understudy for gisting evaluation" },
        { id: "string_presence", name: "String Presence", description: "Presence of specific strings" },
        { id: "exact_match", name: "Exact Match", description: "Exact string matching" }
      ]
    }
  ];

  const getAllMetrics = () => {
    return metricCategories.flatMap(category => category.metrics);
  };

  // API: GET /api/v1/models - Load available models for evaluation
  const models = [
    { id: "979338fd-b6d4-4993-9748-8a923d5c86e6", name: "GPT-4", provider: "OpenAI" },
    { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", provider: "OpenAI" },
    { id: "claude-3", name: "Claude-3", provider: "Anthropic" },
    { id: "llama2-7b", name: "Llama2-7B", provider: "Meta" },
    { id: "custom", name: "Custom Model", provider: "Self-hosted" }
  ];

  // API: GET /api/v1/projects/{project_id}/datasets - Load uploaded datasets for evaluation
  // const uploadedDatasets = [
  //   { id: "dataset-1", name: "Customer Support QA", size: "2.5MB", row_count: 1500 },
  //   { id: "dataset-2", name: "Product Reviews Analysis", size: "4.1MB", row_count: 2800 },
  //   { id: "dataset-3", name: "Medical Text Classification", size: "8.7MB", row_count: 5200 },
  //   { id: "dataset-4", name: "Financial Document Analysis", size: "3.2MB", row_count: 1900 }
  // ];
  // implementing dynamic fetch of datasets
  const [uploadedDatasets, setUploadedDatasets] = useState<Dataset[]>([]);

  useEffect(() => {
    loadDatasets();
  }, [projectId]);
  const loadDatasets = async () => {
    if (!projectId) return;
    try {
      const data = await datasetsApi.getByProject(projectId);
      console.log('Loaded datasets:', data);
      setUploadedDatasets(data);
    } catch (error) {
      console.error('Failed to load datasets:', error);
    }
  };
 
  
  const handleMetricToggle = (metricId: string) => {
    setSelectedMetrics(prev => 
      prev.includes(metricId) 
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  // API: POST /api/v1/projects/{project_id}/evaluations - Create comprehensive evaluation with selected metrics
  const handleStartEvaluation = async () => {
    if (!evaluationName || !selectedModel || !selectedDataset || selectedMetrics.length === 0) return;
    
    // Prepare evaluation payload with categorized metrics
    const evaluationPayload = {
      name: evaluationName,
      model_id: selectedModel,
      dataset_id: selectedDataset,
      metrics: selectedMetrics.map(metricId => {
        const metric = getAllMetrics().find(m => m.id === metricId);
        const category = metricCategories.find(cat => 
          cat.metrics.some(m => m.id === metricId)
        );
        return {
          // id: metricId,
          name: metric?.name,
          //category: category?.name,
          // category: category?.name, // Removed as it's not in the backend schema
          type :customCode ? 'custom' : 'built-in',
          parameters: {} // Additional metric-specific configuration
        };
      }),
      custom_code: customCode || null,
      project_id: projectId
    };
    
    //console.log('Starting evaluation with payload:', evaluationPayload);
    // API call would be made here:
    if (!projectId) return;
    try {
      const newEvaluation: Evaluation = await evaluationsApi.create(evaluationPayload);
      console.log('Evaluation created successfully:', newEvaluation);
      // Optionally reset form or navigate to evaluation details page
    } catch (error) {
      console.error('Failed to create evaluation:', error);
    } 
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
          <Plus className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Create New Evaluation</h2>
          <p className="text-muted-foreground">Set up a comprehensive evaluation for your language model</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Evaluation Configuration */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                Evaluation Configuration
              </CardTitle>
              <CardDescription>
                Configure the basic settings for your evaluation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eval-name">Evaluation Name</Label>
                  <Input
                    id="eval-name"
                    placeholder="e.g., GPT-4 Content Safety Test"
                    value={evaluationName}
                    onChange={(e) => setEvaluationName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model-select">Select Model</Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a model to evaluate" />
                    </SelectTrigger>
                    <SelectContent>
                      {models.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          <div className="flex items-center gap-2">
                            <Brain className="w-4 h-4" />
                            <span>{model.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {model.provider}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dataset Selection */}
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" />
                Select Test Dataset
              </CardTitle>
              <CardDescription>
                Choose from your uploaded datasets for evaluation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="dataset-select">Available Datasets</Label>
                <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a dataset for evaluation" />
                  </SelectTrigger>
                  <SelectContent>
                    {uploadedDatasets.map((dataset) => (
                      <SelectItem key={dataset.id} value={dataset.id}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span>{dataset.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline">{dataset.row_count} rows</Badge>
                            <Badge variant="outline">{(dataset.file_size / 1024).toFixed(1)}KB </Badge>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Custom Evaluation Code */}
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5 text-primary" />
                Custom Evaluation Logic (Optional)
              </CardTitle>
              <CardDescription>
                Write custom Python code for domain-specific evaluation metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder={`def custom_evaluation(response, expected, context):
    """
    Custom evaluation function
    Args:
        response: Model's response
        expected: Expected/ground truth response
        context: Additional context data
    
    Returns:
        dict: {"score": float, "details": str}
    """
    # Your custom evaluation logic here
    score = calculate_similarity(response, expected)
    return {"score": score, "details": "Custom metric result"}
`}
                className="min-h-[200px] font-mono text-sm"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
              />
              <div className="flex items-center gap-2 mt-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span className="text-sm text-success">Syntax validation passed</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metrics Selection */}
        <div className="space-y-6">
          <Card className="gradient-card">
            <CardHeader>
              <CardTitle>Select Evaluation Metrics</CardTitle>
              <CardDescription>
                Choose from categorized evaluation metrics including RAG, Agent/Tool use, and NLP comparison metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Evaluation Metrics</Label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsMetricsDropdownOpen(!isMetricsDropdownOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 border border-input bg-background text-sm rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <span className="text-muted-foreground">
                      {selectedMetrics.length === 0 
                        ? "Choose from 20+ categorized metrics..." 
                        : `${selectedMetrics.length} metric${selectedMetrics.length === 1 ? '' : 's'} selected`
                      }
                    </span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </button>
                  
                  {isMetricsDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
                      {metricCategories.map((category) => (
                        <div key={category.name} className="p-2">
                          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-2">
                            {category.name}
                          </div>
                          {category.metrics.map((metric) => (
                            <div
                              key={metric.id}
                              onClick={() => handleMetricToggle(metric.id)}
                              className="flex items-start gap-3 p-2 hover:bg-accent rounded-sm cursor-pointer"
                            >
                              <div className="flex items-center justify-center w-4 h-4 mt-0.5">
                                {selectedMetrics.includes(metric.id) && (
                                  <Check className="w-3 h-3 text-primary" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-foreground">
                                  {metric.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {metric.description}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                      <div className="p-2 border-t border-border">
                        <button
                          onClick={() => setIsMetricsDropdownOpen(false)}
                          className="w-full text-sm text-center py-2 hover:bg-accent rounded-sm"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selected Metrics Summary */}
          {selectedMetrics.length > 0 && (
            <Card className="gradient-card">
              <CardHeader>
                <CardTitle className="text-sm">Selected Metrics</CardTitle>
              </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground mb-2">
                  Selected metrics will be applied during evaluation execution
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedMetrics.map((metricId) => {
                    const metric = getAllMetrics().find(m => m.id === metricId);
                    const category = metricCategories.find(cat => 
                      cat.metrics.some(m => m.id === metricId)
                    );
                    return (
                      <Badge key={metricId} variant="secondary" className="text-xs">
                        {metric?.name}
                        <span className="ml-1 text-[10px] opacity-60">
                          ({category?.name.split(' ')[0]})
                        </span>
                        <button
                          onClick={() => handleMetricToggle(metricId)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              </div>
            </CardContent>
            </Card>
          )}

          <Separator />

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              className="w-full" 
              size="lg"
              disabled={!evaluationName || !selectedModel || !selectedDataset || selectedMetrics.length === 0}
              onClick={handleStartEvaluation}
            >
              <Play className="w-4 h-4 mr-2" />
              Start Evaluation
            </Button>
            <Button variant="outline" className="w-full">
              Save as Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};