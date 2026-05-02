'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { Button } from '@/components/ui/Button';
import { WorkspaceList } from '@/components/workspace/WorkspaceList';
import { WorkspaceView } from '@/components/workspace/WorkspaceView';
import { Plus, Layers, FileText, PenTool, CheckSquare, Settings } from 'lucide-react';
import type { UUID } from '@/types';

type ActiveView = 'workspace' | 'documents' | 'whiteboards' | 'tasks';

export default function HomePage() {
  const {
    workspaces,
    currentWorkspaceId,
    setCurrentWorkspace,
    createWorkspace,
    loading,
    error,
  } = useAppStore();

  const [activeView, setActiveView] = useState<ActiveView>('workspace');
  const [showNewWorkspace, setShowNewWorkspace] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceDesc, setNewWorkspaceDesc] = useState('');

  const handleCreateWorkspace = async () => {
    if (!newWorkspaceName.trim()) return;
    const ws = await createWorkspace(newWorkspaceName, newWorkspaceDesc || undefined);
    setCurrentWorkspace(ws.id);
    setShowNewWorkspace(false);
    setNewWorkspaceName('');
    setNewWorkspaceDesc('');
  };

  const handleSelectWorkspace = (id: UUID | null) => {
    setCurrentWorkspace(id);
    if (id) {
      setActiveView('workspace');
    }
  };

  const sidebarItems: {
    id: ActiveView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'workspace', label: '概览', icon: Layers },
    { id: 'documents', label: '文档', icon: FileText },
    { id: 'whiteboards', label: '白板', icon: PenTool },
    { id: 'tasks', label: '任务', icon: CheckSquare },
  ];

  if (loading && workspaces.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-dark-400">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <p className="text-dark-400 text-sm">
            请确保后端服务已启动 (cargo run)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-dark-950">
      <aside className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col">
        <div className="p-4 border-b border-dark-800">
          <h1 className="text-xl font-bold text-primary-400 flex items-center gap-2">
            <Layers className="w-6 h-6" />
            Unified Workspace
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-dark-400 uppercase tracking-wider">
              工作空间
            </h2>
            <button
              onClick={() => setShowNewWorkspace(true)}
              className="p-1 hover:bg-dark-800 rounded text-dark-400 hover:text-primary-400 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showNewWorkspace && (
            <div className="mb-4 p-3 bg-dark-800 rounded-lg space-y-2">
              <input
                type="text"
                placeholder="工作空间名称"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-sm text-dark-100 placeholder-dark-400 focus:outline-none focus:border-primary-500"
              />
              <input
                type="text"
                placeholder="描述 (可选)"
                value={newWorkspaceDesc}
                onChange={(e) => setNewWorkspaceDesc(e.target.value)}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded text-sm text-dark-100 placeholder-dark-400 focus:outline-none focus:border-primary-500"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateWorkspace}
                  size="sm"
                  disabled={!newWorkspaceName.trim()}
                >
                  创建
                </Button>
                <Button
                  onClick={() => setShowNewWorkspace(false)}
                  size="sm"
                  variant="ghost"
                >
                  取消
                </Button>
              </div>
            </div>
          )}

          <WorkspaceList
            workspaces={workspaces}
            currentWorkspaceId={currentWorkspaceId}
            onSelect={handleSelectWorkspace}
          />
        </div>

        <div className="p-4 border-t border-dark-800">
          <button className="flex items-center gap-2 text-sm text-dark-400 hover:text-dark-200 transition-colors">
            <Settings className="w-4 h-4" />
            设置
          </button>
        </div>
      </aside>

      {currentWorkspaceId ? (
        <>
          <nav className="w-16 bg-dark-900 border-r border-dark-800 flex flex-col items-center py-4 gap-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
                    activeView === item.id
                      ? 'bg-primary-600 text-white'
                      : 'text-dark-400 hover:bg-dark-800 hover:text-dark-200'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </nav>

          <main className="flex-1 overflow-hidden">
            <WorkspaceView
              workspaceId={currentWorkspaceId}
              activeView={activeView}
            />
          </main>
        </>
      ) : (
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <Layers className="w-16 h-16 text-dark-700 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-dark-200 mb-2">
              欢迎使用 Unified Workspace
            </h2>
            <p className="text-dark-400 mb-8">
              选择一个工作空间开始工作，或创建一个新的工作空间
            </p>
            <Button onClick={() => setShowNewWorkspace(true)}>
              <Plus className="w-4 h-4 mr-2" />
              创建工作空间
            </Button>
          </div>
        </main>
      )}
    </div>
  );
}
