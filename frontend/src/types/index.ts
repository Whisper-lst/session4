export type UUID = string;

export interface User {
  id: UUID;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: UUID;
  name: string;
  description?: string;
  ownerId: UUID;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: UUID;
  title: string;
  content: string;
  workspaceId: UUID;
  createdBy: UUID;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface Whiteboard {
  id: UUID;
  title: string;
  workspaceId: UUID;
  createdBy: UUID;
  createdAt: string;
  updatedAt: string;
}

export type ElementType = 'Rectangle' | 'Circle' | 'Line' | 'Text' | 'Image' | 'Arrow' | 'FreeDraw' | 'StickyNote';

export interface WhiteboardElement {
  id: UUID;
  whiteboardId: UUID;
  elementType: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  data: any;
  zIndex: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'Todo' | 'InProgress' | 'Review' | 'Done' | 'Blocked';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Task {
  id: UUID;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  workspaceId: UUID;
  assigneeId?: UUID;
  creatorId: UUID;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocument {
  title: string;
  content?: string;
  workspaceId: UUID;
  createdBy: UUID;
}

export interface UpdateDocument {
  title?: string;
  content?: string;
}

export interface CreateWhiteboard {
  title: string;
  workspaceId: UUID;
  createdBy: UUID;
}

export interface CreateWhiteboardElement {
  elementType: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  data: any;
  zIndex: number;
}

export interface UpdateWhiteboardElement {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  data?: any;
  zIndex?: number;
}

export interface CreateTask {
  title: string;
  description?: string;
  priority?: TaskPriority;
  workspaceId: UUID;
  assigneeId?: UUID;
  creatorId: UUID;
  dueDate?: string;
}

export interface UpdateTask {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: UUID;
  dueDate?: string;
}

export interface CreateWorkspace {
  name: string;
  description?: string;
  ownerId: UUID;
}

export interface UpdateWorkspace {
  name?: string;
  description?: string;
}
