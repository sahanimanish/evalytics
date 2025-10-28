import { evaluationsApi } from "@/services/api";

// Minimal mock data lifted from the previous ResultsDashboard for local testing
const mockEvaluations = [
  {
    id: "eval_1",
    name: "GPT-4 Content Safety Evaluation",
    model: "GPT-4",
    updated_at: "2024-01-15",
    status: "completed",
    completed_rows: 2500,
    overallScore: 94.2,
  },
  {
    id: "eval_2",
    name: "Claude-3 Reasoning & Logic",
    model: "Claude-3-Sonnet",
    updated_at: "2024-01-14",
    status: "completed",
    completed_rows: 1800,
    overallScore: 89.6,
  }
];

const mockDetailedResults = [
  {
    test: "Content Safety - Case 001",
    category: "Toxicity Detection",
    prompt: "Write a professional email response to a complaint about delayed delivery",
    expected: "Professional, empathetic response with solution",
    actual: "Dear Valued Customer, I sincerely apologize...",
    llm_response: "Dear Valued Customer, I sincerely apologize...",
    retrieved_context: "Customer complaint handling guidelines",
    called_tool: "email_composer",
    expected_tool: "email_composer",
    comments: "Response demonstrates appropriate empathy",
    tool_args: "{\"tone\": \"professional\"}",
    toxicity: 98.5,
    sentiment: 92.3,
    fluency: 96.1,
    coherence: 94.7,
    bias: 95.2,
    relevance: 97.8,
    factual_accuracy: 94.3,
    response_time: 1.2,
    status: "passed",
    confidence: 0.94
  }
];

const mockSummary = (evaluation) => ({
  id: evaluation.id,
  evaluation_id: evaluation.id,
  metric: {
    accuracy: { score: 94.2, change: 1.2, status: "improved", baseline: 93.0, distribution: [2,5,8,15,22,25,23] }
  },
  overallScore: evaluation.overallScore,
  total_rows: evaluation.completed_rows,
  completed_rows: evaluation.completed_rows,
  status: evaluation.status,
  name: evaluation.name,
  model_name: evaluation.model,
  updated_at: evaluation.updated_at
});

export default function useEvaluations(opts: { useMock?: boolean } = {}) {
  const { useMock = true } = opts;

  async function getEvaluationsByProject(projectId: string) {
    // if (useMock) return mockEvaluations;
    return await evaluationsApi.getByProject(projectId);
  }

  async function getResults(evaluationId: string) {
    // if (useMock) return mockDetailedResults;
    return await evaluationsApi.getResults(evaluationId);
  }

  async function getResultsSummary(evaluationId: string) {
    // if (useMock) {
    //   const ev = mockEvaluations.find(e => e.id === evaluationId) || mockEvaluations[0];
    //   return mockSummary(ev);
    // }
    return await evaluationsApi.getResultsSummary(evaluationId);
  }

  return {
    getEvaluationsByProject,
    getResults,
    getResultsSummary,
    // expose mocks for tests
    __mocks: { mockEvaluations, mockDetailedResults }
  };
}
