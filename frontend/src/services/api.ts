// API Service - matches backend API endpoints documentation
import { toast } from "@/hooks/use-toast";
import type {
  Project,
  ProjectStats,
  Dataset,
  Model,
  ModelProvider,
  Evaluation,
  EvaluationProgress,
  CreateProjectRequest,
  CreateDatasetRequest,
  CreateModelRequest,
  CreateEvaluationRequest,
  ProjectMember,
  AddProjectMemberRequest,
  Project_Details
} from "@/types/api";
import { get } from "http";

export type {
  Project,
  ProjectStats,
  Dataset,
  Model,
  ModelProvider,
  Evaluation,
  EvaluationProgress,
  CreateProjectRequest,
  CreateDatasetRequest,
  CreateModelRequest,
  CreateEvaluationRequest,
  ProjectMember,
  AddProjectMemberRequest,
  Project_Details
} from "@/types/api";


// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8001/api/v1";

// Helper to get auth token from localStorage
const getAuthToken = (): string | null => {
  // Assuming you store the token under the key 'auth_token' after login
  // return localStorage.getItem('auth_token');
  // const token = postLoginData()
  // console.log("token in api.ts:", token)
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0QGdtYWlsLmNvbSIsImV4cCI6MTc2MTIzODkzOH0.BukeMWOW41s4Og7Ln0f_A1-Y14qcPfGujqBZM-2NR2A"
};



async function postLoginData() {
    // 1. Prepare the Data
    const payload = {
        email:"test@gmail.com" ,
        password:"test"
    };

    try {
        // 2. Send the POST Request
        const response = await fetch(API_BASE_URL+'/auth/auth/login', {
            // Specify the method
            method: 'POST', 
            // 3. Set the Headers
            // Critical header to tell the server the body is JSON
            headers: {
                'Content-Type': 'application/json' 
            },
            // 4. Set the Body (Payload)
            // Convert the JavaScript object to a JSON string
            body: JSON.stringify(payload) 
        });

        // 5. Handle the Response Status
        if (!response.ok) {
            // Throws an error for 4xx or 5xx status codes
            console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
            // Optionally, try to read the error message from the server
            const errorBody = await response.json().catch(() => ({ message: 'No detailed error body.' }));
            console.error("Server Error Detail:", errorBody);
            return null;
        }

        // 6. Return the Response Data
        console.log(`✅ Request successful! Status Code: ${response.status}`);
        // Parse and return the JSON body from the server
        return await response.json(); 

    } catch (error) {
        // Handle network errors (e.g., DNS failure, connection refused)
        console.error('❌ Network or Fetch Error:', error);
        return null;
    }
}


// Helper for API calls
const apiCall = async <T,>(endpoint: string, options?: RequestInit): Promise<T> => {
  const token = await postLoginData()
  // console.log("token in apiCall:", token.access_token)
  //const token = etAuthToken();
  const authHeaders = token ? { 'Authorization': `Bearer ${token.access_token}` } : {};

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
     headers: {
      'Content-Type': 'application/json',
      ...authHeaders, // Add authHeaders here
      ...options?.headers,
    },
  });   
  

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  // Handle cases where the response body might be empty (e.g., for a 204 No Content response)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  }
  return undefined as T;
};

// Projects API
export const projectsApi = {
  getAll: async (): Promise<Project[]> => {
    return apiCall<Project[]>('/projects');
  },

  getById: async (id: string): Promise<Project> => {
    return apiCall<Project>(`/projects/${id}`);
  },

  // New function to get project details
  getProjectDetails: async (id: string): Promise<Project_Details> => {
    return apiCall<Project_Details>(`/projects/${id}/details`);
  },

  getStats: async (id: string): Promise<ProjectStats> => {
    return apiCall<ProjectStats>(`/projects/${id}/stats`);
  },

  create: async (data: CreateProjectRequest): Promise<Project> => {
    const project = await apiCall<Project>('/projects/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    toast({
      title: "Project Created",
      description: `${data.name} has been created successfully.`,
    });
    return project;
  },

  update: async (id: string, data: Partial<Project>): Promise<Project> => {
    const project = await apiCall<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    toast({
      title: "Project Updated",
      description: "Project has been updated successfully.",
    });
    return project;
  },

  delete: async (id: string): Promise<void> => {
    await apiCall<void>(`/projects/${id}`, { method: 'DELETE' });
    toast({
      title: "Project Deleted",
      description: "Project has been deleted successfully.",
      variant: "destructive",
    });
  },
};

// Datasets API
export const datasetsApi = {
  getByProject: async (projectId: string): Promise<Dataset[]> => {
    return apiCall<Dataset[]>(`/projects/${projectId}/datasets`);
  },

  getById: async (id: string): Promise<Dataset> => {
    return apiCall<Dataset>(`/datasets/${id}`);
  },

  upload: async (
    projectId: string,
    file: File,
    name: string,
    description: string
  ): Promise<Dataset> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('description', description);

    const tokenData = await postLoginData();
    const authHeaders = tokenData ? { 'Authorization': `Bearer ${tokenData.access_token}` } : {};

    const response = await fetch(`${API_BASE_URL}/projects/${projectId}/datasets`, {
      method: 'POST',
      body: formData,
      headers: authHeaders, // Don't set Content-Type, browser does it for FormData
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Upload failed with status: ' + response.status }));
      throw new Error(error.detail || 'Upload failed');
    }

    toast({
      title: "Dataset Uploaded",
      description: `${name} has been uploaded successfully.`,
    });
    return response.json();
  },

  download: async (
    datasetId: string,
    type: 'original' | 'processed' = 'processed'
  ): Promise<Blob> => {
    const tokenData = await postLoginData();
    const authHeaders = tokenData ? { 'Authorization': `Bearer ${tokenData.access_token}` } : {};
    const response = await fetch(
      `${API_BASE_URL}/datasets/${datasetId}/download?type=${type}`,
      { 
        method: 'GET',
        headers: authHeaders,
      }
    );
    if (!response.ok) throw new Error('Download failed');
    return response.blob();
  },

  delete: async (id: string): Promise<void> => {
    await apiCall<void>(`/datasets/${id}`, { method: 'DELETE' });
    toast({
      title: "Dataset Deleted",
      description: "Dataset has been deleted successfully.",
      variant: "destructive",
    });
  },
};

// Models API
export const modelsApi = {
  getByProject: async (projectId: string): Promise<Model[]> => {
    return apiCall<Model[]>(`/models/projects/${projectId}/models`);
  },

  getById: async (id: string): Promise<Model[]> => {
    return apiCall<Model[]>('`/models//projects/{id}');
  },

  getProviders: async (): Promise<ModelProvider[]> => {
    return apiCall<ModelProvider[]>('/models/providers');
  },

  create: async (project_id,data: CreateModelRequest): Promise<Model> => {
    const model = await apiCall<Model>(`/models/projects/${project_id}/create`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    toast({
      title: "Model Added",
      description: `${data.name} has been configured successfully.`,
    });
    return model;
  },

  update: async (id: string, data: Partial<CreateModelRequest>): Promise<Model> => {
    const model = await apiCall<Model>(`/models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    toast({
      title: "Model Updated",
      description: `${data.name} has been updated successfully.`,
    });
    return model;
  },

  test: async (id: string): Promise<{ success: boolean; message: string }> => {
    const result = await apiCall<{ success: boolean; message: string }>(`/models/${id}/test`, {
      method: 'POST',
    });
    const { success } = result;
    if (success) {
      toast({
        title: "Connection Test Successful",
        description: "Model is responding correctly.",
      });
    } else {
      toast({
        title: "Connection Test Failed",
        description: "Unable to connect to the model.",
        variant: "destructive",
      });
    }
    return result;
  },

  delete: async (id: string, project_id: string): Promise<void> => {
  //  /{model_id}
    await apiCall<void>(`/models/projects/${project_id}/models/${id}`, { method: 'DELETE' });
    toast({
      title: "Model Deleted",
      description: "Model has been deleted successfully.",
      variant: "destructive",
    });
  },

  
};

// Evaluations API
export const evaluationsApi = {
  getByProject: async (projectId: string): Promise<Evaluation[]> => {
    return apiCall<Evaluation[]>(`/projects/${projectId}/evaluations`);
  },

  getById: async (id: string): Promise<Evaluation> => {
    return apiCall<Evaluation>(`/evaluations/${id}`);
  },

  create: async (data: CreateEvaluationRequest): Promise<Evaluation> => {
    const evaluation = await apiCall<Evaluation>(`/projects/${data.project_id}/evaluations`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    toast({
      title: "Evaluation Created",
      description: `${data.name} will start processing shortly.`,
    });
    return evaluation;
  },

  cancel: async (id: string): Promise<void> => {
    await apiCall<void>(`/evaluations/${id}/cancel`, { method: 'POST' });
    toast({
      title: "Evaluation Cancelled",
      description: "Evaluation has been cancelled.",
    });
  },

  getProgress: async (id: string): Promise<EvaluationProgress> => {
    return apiCall<EvaluationProgress>(`/evaluations/${id}/progress`);
  },

  getResults: async (evaluationId: string): Promise<any> => { 
    return apiCall<any>(`/evaluations/${evaluationId}/results`);
  }
  ,

  getResultsSummary: async (evaluationId: string): Promise<any> => { 
    return apiCall<any>(`/evaluations/${evaluationId}/summary`);
  }
  ,
  getResultsPaginated: async (evaluationId: string, skip: number, limit: number): Promise<any> => { 
    return apiCall<any>(`/evaluations/${evaluationId}/detailed`);
  }
  ,

  // WebSocket connection for real-time progress
  connectProgressSocket: (
    evaluationId: string,
    onProgress: (progress: EvaluationProgress) => void
  ): WebSocket => {
    const wsUrl = (API_BASE_URL.replace(/^http/, 'ws')) + `/evaluations/${evaluationId}/status`;
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      const progress = JSON.parse(event.data);
      onProgress(progress);
    };
    return ws;
  },

  delete: async (id: string): Promise<void> => {
    await apiCall<void>(`/evaluations/${id}`, { method: 'DELETE' });
    toast({
      title: "Evaluation Deleted",
      description: "Evaluation has been deleted successfully.",
      variant: "destructive",
    });
  },
};

// Project Members API
export const projectMembersApi = {
  getAll: async (projectId: string): Promise<ProjectMember[]> => {
    return apiCall<ProjectMember[]>(`/projects/${projectId}/members`);
  },

  add: async (
    projectId: string,
    data: AddProjectMemberRequest
  ): Promise<ProjectMember> => {
    const member = await apiCall<ProjectMember>(`/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    toast({
      title: "Member Added",
      description: `${data.email} has been added to the project.`,
    });
    return member;
  },

  updateRole: async (
    projectId: string,
    memberId: string,
    role: 'viewer' | 'editor' | 'admin'
  ): Promise<void> => {
    await apiCall<void>(`/projects/${projectId}/members/${memberId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    toast({
      title: "Role Updated",
      description: "Member role has been updated successfully.",
    });
  },

  remove: async (projectId: string, memberId: string): Promise<void> => {
    await apiCall<void>(`/projects/${projectId}/members/${memberId}`, {
      method: 'DELETE',
    });
    toast({
      title: "Member Removed",
      description: "Member has been removed from the project.",
      variant: "destructive",
    });
  },
};

// Health check
export const healthCheck = async (): Promise<{ status: string }> => {
  try {
    return await apiCall<{ status: string }>('/health');
  } catch (error) {
    return { status: 'offline' };
  }
};
