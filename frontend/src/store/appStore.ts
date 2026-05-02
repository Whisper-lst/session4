import { create } from 'zustand';
import type { Workspace, Document, Whiteboard, Task, UUID } from '@/types';
import { workspaceApi, documentApi, whiteboardApi, taskApi } from '@/lib/api';

interface AppState {
  currentUser: { id: UUID; name: string; email: string } | null;
  workspaces: Workspace[];
  currentWorkspaceId: UUID | null;
  documents: Document[];
  whiteboards: Whiteboard[];
  tasks: Task[];
  loading: boolean;
  error: string | null;

  setCurrentUser: (user: { id: UUID; name: string; email: string } | null) => void;
  loadWorkspaces: () => Promise<void>;
  createWorkspace: (name: string, description?: string) => Promise<Workspace>;
  deleteWorkspace: (id: UUID) => Promise<void>;
  setCurrentWorkspace: (id: UUID | null) => void;
  
  loadWorkspaceData: (workspaceId: UUID) => Promise<void>;
  
  createDocument: (title: string, content?: string) => Promise<Document>;
  updateDocument: (id: UUID, data: { title?: string; content?: string }) => Promise<Document>;
  deleteDocument: (id: UUID) => Promise<void>;
  
  createWhiteboard: (title: string) => Promise<Whiteboard>;
  deleteWhiteboard: (id: UUID) => Promise<void>;
  
  createTask: (title: string, description?: string) => Promise<Task>;
  updateTask: (id: UUID, data: Partial<Task>) => Promise<Task>;
  deleteTask: (id: UUID) => Promise<void>;
}

const DEFAULT_USER = {
  id: '00000000-0000-0000-0000-000000000001' as UUID,
  name: '默认用户',
  email: 'user@example.com',
};

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: DEFAULT_USER,
  workspaces: [],
  currentWorkspaceId: null,
  documents: [],
  whiteboards: [],
  tasks: [],
  loading: false,
  error: null,

  setCurrentUser: (user) => set({ currentUser: user }),

  loadWorkspaces: async () => {
    set({ loading: true, error: null });
    try {
      const workspaces = await workspaceApi.list();
      set({ workspaces, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createWorkspace: async (name: string, description?: string) => {
    const { currentUser } = get();
    if (!currentUser) throw new Error('No user logged in');

    const workspace = await workspaceApi.create({
      name,
      description,
      ownerId: currentUser.id,
    });

    set((state) => ({
      workspaces: [...state.workspaces, workspace],
    }));

    return workspace;
  },

  deleteWorkspace: async (id: UUID) => {
    await workspaceApi.delete(id);
    set((state) => ({
      workspaces: state.workspaces.filter((w) => w.id !== id),
      currentWorkspaceId: state.currentWorkspaceId === id ? null : state.currentWorkspaceId,
    }));
  },

  setCurrentWorkspace: (id) => set({ currentWorkspaceId: id }),

  loadWorkspaceData: async (workspaceId: UUID) => {
    set({ loading: true, error: null });
    try {
      const [documents, whiteboards, tasks] = await Promise.all([
        documentApi.list(workspaceId),
        whiteboardApi.list(workspaceId),
        taskApi.list(workspaceId),
      ]);
      set({
        documents,
        whiteboards,
        tasks,
        loading: false,
      });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createDocument: async (title: string, content?: string) => {
    const { currentWorkspaceId, currentUser } = get();
    if (!currentWorkspaceId || !currentUser) throw new Error('Missing workspace or user');

    const document = await documentApi.create({
      title,
      content,
      workspaceId: currentWorkspaceId,
      createdBy: currentUser.id,
    });

    set((state) => ({
      documents: [...state.documents, document],
    }));

    return document;
  },

  updateDocument: async (id: UUID, data: { title?: string; content?: string }) => {
    const updated = await documentApi.update(id, data);
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? updated : d)),
    }));
    return updated;
  },

  deleteDocument: async (id: UUID) => {
    await documentApi.delete(id);
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    }));
  },

  createWhiteboard: async (title: string) => {
    const { currentWorkspaceId, currentUser } = get();
    if (!currentWorkspaceId || !currentUser) throw new Error('Missing workspace or user');

    const whiteboard = await whiteboardApi.create({
      title,
      workspaceId: currentWorkspaceId,
      createdBy: currentUser.id,
    });

    set((state) => ({
      whiteboards: [...state.whiteboards, whiteboard],
    }));

    return whiteboard;
  },

  deleteWhiteboard: async (id: UUID) => {
    await whiteboardApi.delete(id);
    set((state) => ({
      whiteboards: state.whiteboards.filter((w) => w.id !== id),
    }));
  },

  createTask: async (title: string, description?: string) => {
    const { currentWorkspaceId, currentUser } = get();
    if (!currentWorkspaceId || !currentUser) throw new Error('Missing workspace or user');

    const task = await taskApi.create({
      title,
      description,
      workspaceId: currentWorkspaceId,
      creatorId: currentUser.id,
    });

    set((state) => ({
      tasks: [...state.tasks, task],
    }));

    return task;
  },

  updateTask: async (id: UUID, data: Partial<Task>) => {
    const updated = await taskApi.update(id, data);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }));
    return updated;
  },

  deleteTask: async (id: UUID) => {
    await taskApi.delete(id);
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));
  },
}));
