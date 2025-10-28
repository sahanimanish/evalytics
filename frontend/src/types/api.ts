// API Types matching backend schema

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  owner_id?: string;
  tags?: string[];
  status: 'active' | 'archived' | 'completed';
  created_at: string;
  updated_at: string;
  dataset_count?: number;
  evaluation_count?: number;
  //avg_score?: number;
}

// add project details interface
export interface Project_Details extends Project {
  datasets: Dataset[];
  evaluations: Evaluation[];
  member_count: number;
}

export interface ProjectStats {
  dataset_count: number;
  evaluation_count: number;
  total_rows_evaluated: number;
  avg_score: number;
  recent_evaluations: RecentEvaluation[];
  metrics_breakdown: Record<string, number>;
}

export interface RecentEvaluation {
  id: string;
  name: string;
  status: EvaluationStatus;
  score?: number;
  created_at: string;
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  project_id: string;
  original_file_path: string;
  processed_file_path?: string;
  file_type: string;
  file_size: number;
  original_columns?: string[];
  processed_columns?: string[];
  row_count: number;
  has_evaluation_results: boolean;
  last_evaluation_update?: string;
  status: 'processing' | 'ready' | 'error' | 'updating_results';
  created_at: string;
  updated_at: string;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  api_key: string;
  end_point: string;
  config: Record<string, any>;
  owner_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ModelProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'cohere' | 'huggingface' | 'custom';
  requires_api_key?: boolean;
  supported_models: string[];
}

export type EvaluationStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface Evaluation {
  id: string;
  name: string;
  project_id: string;
  dataset_id: string;
  model_id: string;
  metrics: MetricConfig[];
  status: EvaluationStatus;
  progress: number;
  error_message?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MetricConfig {
  name: string;
  type: 'builtin' | 'custom';
  parameters?: Record<string, any>;
  code?: string;
}
export interface EvaluationResultSummary {
  total_rows: number;
  completed_rows: number;
  average_score: number | null;
  metric_scores_summary: Record<string, { average: number }>;
}
export interface EvaluationResult {
  id: string;
  evaluation_id: string;
  row_index: number;
  prompt: string;
  response?: string;
  ground_truth?: string;
  metric_scores: Record<string, number>;
  created_at: string;
}

export interface EvaluationProgress {
  evaluation_id: string;
  status: EvaluationStatus;
  progress: number;
  current_row?: number;
  total_rows?: number;
  estimated_time_remaining?: number;
  error?: string;
}

// Request/Response types
export interface CreateProjectRequest {
  name: string;
  description: string;
  tags?: string[];
}

export interface CreateDatasetRequest {
  name: string;
  description: string;
  project_id: string;
}

export interface CreateModelRequest {
  name: string;
  provider: string;
  project_id: string;
  api_key: string;
  end_point: string;
  is_custom: boolean;
  config?: Record<string, any>;
}

export interface CreateEvaluationRequest {
  name: string;
  project_id: string;
  dataset_id: string;
  model_id: string;
  metrics: MetricConfig[];
  prompt_template?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ErrorResponse {
  detail: string;
  error_code?: string;
}

// Project Members
export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: 'viewer' | 'editor' | 'admin';
  added_at: string;
  added_by: string;
}

export interface AddProjectMemberRequest {
  email: string;
  role: 'viewer' | 'editor' | 'admin';
}
export interface UpdateProjectMemberRequest {
  role: 'viewer' | 'editor' | 'admin';
}

// Pagination
export interface PaginatedResponse<T> {
  total: number;  // Total number of items
  page: number;   // Current page number
  size: number;   // Number of items per page
  items: T[];    // Array of items
}