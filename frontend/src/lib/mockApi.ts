// Mock API service for development
import { toast } from "@/hooks/use-toast";
import type { Project, Dataset, Model, Evaluation, ProjectStats } from "@/types/api";

// Re-export types for backwards compatibility
export type { Project, Dataset, Model, Evaluation, ProjectStats } from "@/types/api";

// Mock data
const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Customer Support Chatbot',
    description: 'Evaluating response quality and accuracy for customer support scenarios',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-20T15:30:00Z',
    status: 'active',
    tags: ['chatbot', 'support'],
    dataset_count: 3,
    evaluation_count: 12,
    avg_score: 0.87
  },
  {
    id: '2',
    name: 'Content Moderation',
    description: 'Testing content filtering and classification accuracy',
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-18T11:20:00Z',
    status: 'active',
    tags: ['safety', 'moderation'],
    dataset_count: 2,
    evaluation_count: 8,
    avg_score: 0.92
  }
];

const mockDatasets: Dataset[] = [
  {
    id: '1',
    project_id: '1',
    name: 'Support Tickets Q1',
    description: 'Customer support tickets from Q1 2024',
    row_count: 1500,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-18T09:30:00Z',
    file_type: 'CSV',
    status: 'ready',
    original_file_path: '/uploads/support_tickets_q1.csv',
    processed_file_path: '/processed/support_tickets_q1_with_results.csv',
    file_size: 245760,
    original_columns: ['ticket_id', 'customer_message', 'agent_response', 'category', 'priority'],
    processed_columns: ['ticket_id', 'customer_message', 'agent_response', 'category', 'priority', 'toxicity_score', 'relevance_score', 'sentiment_score'],
    has_evaluation_results: true,
    last_evaluation_update: '2024-01-18T09:30:00Z'
  },
  {
    id: '2',
    project_id: '1',
    name: 'FAQ Dataset',
    description: 'Frequently asked questions and answers',
    row_count: 250,
    created_at: '2024-01-16T14:20:00Z',
    updated_at: '2024-01-16T14:20:00Z',
    file_type: 'JSON',
    status: 'ready',
    original_file_path: '/uploads/faq_dataset.json',
    file_size: 89234,
    original_columns: ['question', 'answer', 'category', 'confidence'],
    has_evaluation_results: false
  }
];

const mockModels: Model[] = [
  {
    id: '1',
    name: 'GPT-4',
    provider: 'openai',
    model_id: 'gpt-4',
    config: { temperature: 0.7, max_tokens: 2000 },
    is_custom: false,
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-10T10:00:00Z'
  },
  {
    id: '2',
    name: 'Claude-3-Sonnet',
    provider: 'anthropic',
    model_id: 'claude-3-sonnet-20240229',
    config: { temperature: 0.7, max_tokens: 2000 },
    is_custom: false,
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-10T10:00:00Z'
  },
  {
    id: '3',
    name: 'Llama-2-70B',
    provider: 'huggingface',
    model_id: 'meta-llama/Llama-2-70b-chat-hf',
    config: { temperature: 0.7, max_tokens: 2000 },
    is_custom: false,
    created_at: '2024-01-10T10:00:00Z',
    updated_at: '2024-01-10T10:00:00Z'
  }
];

const mockEvaluations: Evaluation[] = [
  {
    id: '1',
    project_id: '1',
    name: 'Response Quality Test',
    model_id: '1',
    dataset_id: '1',
    metrics: [
      { name: 'accuracy', type: 'builtin' },
      { name: 'relevance', type: 'builtin' },
      { name: 'coherence', type: 'builtin' }
    ],
    status: 'completed',
    progress: 100,
    started_at: '2024-01-18T09:00:00Z',
    completed_at: '2024-01-18T09:45:00Z',
    created_at: '2024-01-18T09:00:00Z',
    updated_at: '2024-01-18T09:45:00Z'
  },
  {
    id: '2',
    project_id: '1',
    name: 'Speed vs Quality',
    model_id: '2',
    dataset_id: '1',
    metrics: [
      { name: 'response_time', type: 'builtin' },
      { name: 'accuracy', type: 'builtin' }
    ],
    status: 'running',
    progress: 67,
    started_at: '2024-01-19T14:30:00Z',
    created_at: '2024-01-19T14:30:00Z',
    updated_at: '2024-01-19T15:00:00Z'
  }
];

// Mock API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Projects API
export const projectsApi = {
  getAll: async (): Promise<Project[]> => {
    await delay(500);
    return [...mockProjects];
  },

  getById: async (id: string): Promise<Project | null> => {
    await delay(300);
    return mockProjects.find(p => p.id === id) || null;
  },

  create: async (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> => {
    await delay(800);
    const newProject: Project = {
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      dataset_count: 0,
      evaluation_count: 0,
      avg_score: 0
    };
    mockProjects.push(newProject);
    toast({
      title: "Project Created",
      description: `${newProject.name} has been created successfully.`,
    });
    return newProject;
  },

  update: async (id: string, data: Partial<Project>): Promise<Project | null> => {
    await delay(600);
    const index = mockProjects.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    mockProjects[index] = { 
      ...mockProjects[index], 
      ...data, 
      updated_at: new Date().toISOString() 
    };
    toast({
      title: "Project Updated",
      description: "Project has been updated successfully.",
    });
    return mockProjects[index];
  },

  delete: async (id: string): Promise<boolean> => {
    await delay(400);
    const index = mockProjects.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    mockProjects.splice(index, 1);
    toast({
      title: "Project Deleted",
      description: "Project has been deleted successfully.",
      variant: "destructive"
    });
    return true;
  }
};

// Datasets API
export const datasetsApi = {
  getByProject: async (projectId: string): Promise<Dataset[]> => {
    await delay(400);
    return mockDatasets.filter(d => d.project_id === projectId);
  },

  upload: async (file: File, projectId: string, name: string, description: string): Promise<Dataset> => {
    await delay(2000); // Simulate upload time
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const originalColumns = fileExtension === 'csv' 
      ? ['column_1', 'column_2', 'column_3', 'target'] 
      : ['id', 'text', 'label'];
    
    const newDataset: Dataset = {
      id: Date.now().toString(),
      project_id: projectId,
      name,
      description,
      row_count: Math.floor(Math.random() * 5000) + 100,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      file_type: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
      status: 'ready',
      original_file_path: `/uploads/${Date.now()}_${file.name}`,
      file_size: file.size,
      original_columns: originalColumns,
      has_evaluation_results: false
    };
    mockDatasets.push(newDataset);
    toast({
      title: "Dataset Uploaded",
      description: `${newDataset.name} has been uploaded and stored in filesystem.`,
    });
    return newDataset;
  },

  // API: GET /api/v1/datasets/{dataset_id}/download
  download: async (datasetId: string, type: 'original' | 'processed' = 'processed'): Promise<{ url: string; filename: string }> => {
    await delay(500);
    const dataset = mockDatasets.find(d => d.id === datasetId);
    if (!dataset) throw new Error('Dataset not found');
    
    const filePath = type === 'processed' && dataset.processed_file_path 
      ? dataset.processed_file_path 
      : dataset.original_file_path;
    
    const filename = filePath.split('/').pop() || `dataset_${datasetId}.csv`;
    
    // In real implementation, this would generate a signed URL or trigger download
    return {
      url: `${window.location.origin}/api/v1/files/download${filePath}`,
      filename
    };
  },

  // API: POST /api/v1/datasets/{dataset_id}/update-results
  updateWithResults: async (datasetId: string, evaluationId: string, results: any[]): Promise<Dataset> => {
    await delay(1500); // Simulate file processing time
    const datasetIndex = mockDatasets.findIndex(d => d.id === datasetId);
    if (datasetIndex === -1) throw new Error('Dataset not found');
    
    const dataset = mockDatasets[datasetIndex];
    const processedColumns = [...dataset.original_columns];
    
    // Add metric columns based on results
    const metricNames = results.length > 0 ? Object.keys(results[0].metric_scores || {}) : [];
    metricNames.forEach(metric => {
      if (!processedColumns.includes(`${metric}_score`)) {
        processedColumns.push(`${metric}_score`);
      }
    });
    
    mockDatasets[datasetIndex] = {
      ...dataset,
      processed_file_path: `/processed/${dataset.id}_with_results.csv`,
      processed_columns: processedColumns,
      has_evaluation_results: true,
      last_evaluation_update: new Date().toISOString(),
      status: 'ready'
    };
    
    toast({
      title: "Dataset Updated",
      description: `Evaluation results have been added to ${dataset.name}.`,
    });
    
    return mockDatasets[datasetIndex];
  }
};

// Models API
export const modelsApi = {
  getAll: async (): Promise<Model[]> => {
    await delay(300);
    return [...mockModels];
  },

  create: async (data: Omit<Model, 'id' | 'created_at' | 'updated_at'>): Promise<Model> => {
    await delay(600);
    const newModel: Model = {
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockModels.push(newModel);
    toast({
      title: "Model Added",
      description: `${newModel.name} has been configured successfully.`,
    });
    return newModel;
  },

  test: async (id: string): Promise<boolean> => {
    await delay(1500);
    const success = Math.random() > 0.2; // 80% success rate
    if (success) {
      toast({
        title: "Connection Test Successful",
        description: "Model is responding correctly.",
      });
    } else {
      toast({
        title: "Connection Test Failed",
        description: "Unable to connect to the model. Please check your configuration.",
        variant: "destructive"
      });
    }
    return success;
  }
};

// Evaluations API
export const evaluationsApi = {
  getByProject: async (projectId: string): Promise<Evaluation[]> => {
    await delay(400);
    return mockEvaluations.filter(e => e.project_id === projectId);
  },

  create: async (data: Omit<Evaluation, 'id' | 'created_at' | 'updated_at' | 'status' | 'progress'>): Promise<Evaluation> => {
    await delay(1000);
    const newEvaluation: Evaluation = {
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'pending',
      progress: 0
    };
    mockEvaluations.push(newEvaluation);
    
    // Simulate evaluation running
    setTimeout(() => {
      newEvaluation.status = 'running';
      newEvaluation.progress = 10;
      newEvaluation.started_at = new Date().toISOString();
      toast({
        title: "Evaluation Started",
        description: `${newEvaluation.name} is now running.`,
      });
    }, 2000);

    // Simulate completion and update dataset with results
    setTimeout(async () => {
      newEvaluation.status = 'completed';
      newEvaluation.progress = 100;
      newEvaluation.completed_at = new Date().toISOString();

      // Update dataset with evaluation results
      try {
        const mockResultsArray = Array.from({ length: 10 }, (_, index) => ({
          row_index: index,
          metric_scores: Object.fromEntries(
            data.metrics.map(metric => [
              metric.name, 
              Math.random() * 0.4 + 0.6 // Random score between 0.6-1.0
            ])
          )
        }));

        await datasetsApi.updateWithResults(data.dataset_id, newEvaluation.id, mockResultsArray);
        
        toast({
          title: "Evaluation Completed",
          description: `${newEvaluation.name} finished and dataset updated with results.`,
        });
      } catch (error) {
        console.error('Failed to update dataset with results:', error);
        toast({
          title: "Evaluation Completed",
          description: `${newEvaluation.name} finished but failed to update dataset.`,
          variant: "destructive"
        });
      }
    }, 10000);

    return newEvaluation;
  }
};