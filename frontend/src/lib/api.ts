import type {
  Workspace, Document, Whiteboard, WhiteboardElement, Task,
  CreateDocument, UpdateDocument, CreateWhiteboard, CreateWhiteboardElement,
  UpdateWhiteboardElement, CreateTask, UpdateTask, CreateWorkspace, UpdateWorkspace, UUID
} from '@/types';

const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Workspace API
export const workspaceApi = {
  list: (): Promise<Workspace[]> => request('/workspaces'),
  get: (id: UUID): Promise<Workspace> => request(`/workspaces/${id}`),
  create: (data: CreateWorkspace): Promise<Workspace> =>
    request('/workspaces', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: UUID, data: UpdateWorkspace): Promise<Workspace> =>
    request(`/workspaces/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: UUID): Promise<void> =>
    request(`/workspaces/${id}`, { method: 'DELETE' }),
};

// Document API
export const documentApi = {
  list: (workspaceId: UUID): Promise<Document[]> =>
    request(`/documents?workspace_id=${workspaceId}`),
  get: (id: UUID): Promise<Document> => request(`/documents/${id}`),
  create: (data: CreateDocument): Promise<Document> =>
    request('/documents', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: UUID, data: UpdateDocument): Promise<Document> =>
    request(`/documents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: UUID): Promise<void> =>
    request(`/documents/${id}`, { method: 'DELETE' }),
};

// Whiteboard API
export const whiteboardApi = {
  list: (workspaceId: UUID): Promise<Whiteboard[]> =>
    request(`/whiteboards?workspace_id=${workspaceId}`),
  get: (id: UUID): Promise<Whiteboard> => request(`/whiteboards/${id}`),
  create: (data: CreateWhiteboard): Promise<Whiteboard> =>
    request('/whiteboards', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: UUID): Promise<void> =>
    request(`/whiteboards/${id}`, { method: 'DELETE' }),
  listElements: (whiteboardId: UUID): Promise<WhiteboardElement[]> =>
    request(`/whiteboards/${whiteboardId}/elements`),
  createElement: (whiteboardId: UUID, data: CreateWhiteboardElement): Promise<WhiteboardElement> =>
    request(`/whiteboards/${whiteboardId}/elements`, { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
  updateElement: (whiteboardId: UUID, elementId: UUID, data: UpdateWhiteboardElement): Promise<WhiteboardElement> =>
    request(`/whiteboards/${whiteboardId}/elements/${elementId}`, { 
      method: 'PUT', 
      body: JSON.stringify(data) 
    }),
  deleteElement: (whiteboardId: UUID, elementId: UUID): Promise<void> =>
    request(`/whiteboards/${whiteboardId}/elements/${elementId}`, { method: 'DELETE' }),
};

// Task API
export const taskApi = {
  list: (workspaceId: UUID): Promise<Task[]> =>
    request(`/tasks?workspace_id=${workspaceId}`),
  get: (id: UUID): Promise<Task> => request(`/tasks/${id}`),
  create: (data: CreateTask): Promise<Task> =>
    request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: UUID, data: UpdateTask): Promise<Task> =>
    request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: UUID): Promise<void> =>
    request(`/tasks/${id}`, { method: 'DELETE' }),
};
