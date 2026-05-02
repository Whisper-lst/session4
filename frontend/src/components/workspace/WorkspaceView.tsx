'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import type { UUID } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DocumentEditor } from '@/components/document/DocumentEditor';
import { WhiteboardEditor } from '@/components/whiteboard/WhiteboardEditor';
import { TaskBoard } from '@/components/task/TaskBoard';
import { Plus, FileText, PenTool, CheckSquare, Trash2, Pencil, X } from 'lucide-react';
import { cn, formatRelativeDate } from '@/lib/utils';

type ActiveView = 'workspace' | 'documents' | 'whiteboards' | 'tasks';
type EditorMode = 'none' | 'document' | 'whiteboard' | 'task';

interface WorkspaceViewProps {
  workspaceId: UUID;
  activeView: ActiveView;
}

export function WorkspaceView({ workspaceId, activeView }: WorkspaceViewProps) {
  const {
    documents,
    whiteboards,
    tasks,
    loadWorkspaceData,
    createDocument,
    createWhiteboard,
    createTask,
    deleteDocument,
    deleteWhiteboard,
    deleteTask,
    loading,
  } = useAppStore();

  const [editorMode, setEditorMode] = useState<EditorMode>('none');
  const [selectedItemId, setSelectedItemId] = useState<UUID | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  useEffect(() => {
    loadWorkspaceData(workspaceId);
  }, [workspaceId, loadWorkspaceData]);

  const handleCreateItem = async () => {
    if (!newItemName.trim()) return;

    if (activeView === 'documents') {
      await createDocument(newItemName);
    } else if (activeView === 'whiteboards') {
      await createWhiteboard(newItemName);
    } else if (activeView === 'tasks') {
      await createTask(newItemName);
    }

    setCreatingNew(false);
    setNewItemName('');
  };

  const handleSelectItem = (id: UUID) => {
    setSelectedItemId(id);
    if (activeView === 'documents') {
      setEditorMode('document');
    } else if (activeView === 'whiteboards') {
      setEditorMode('whiteboard');
    } else if (activeView === 'tasks') {
      setEditorMode('task');
    }
  };

  const handleDeleteItem = async (id: UUID, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除此项吗？')) {
      if (activeView === 'documents') {
        await deleteDocument(id);
      } else if (activeView === 'whiteboards') {
        await deleteWhiteboard(id);
      } else if (activeView === 'tasks') {
        await deleteTask(id);
      }
      if (selectedItemId === id) {
        setSelectedItemId(null);
        setEditorMode('none');
      }
    }
  };

  const viewConfig = {
    documents: {
      title: '文档',
      icon: FileText,
      items: documents,
      emptyText: '暂无文档',
      createButton: '新建文档',
    },
    whiteboards: {
      title: '白板',
      icon: PenTool,
      items: whiteboards,
      emptyText: '暂无白板',
      createButton: '新建白板',
    },
    tasks: {
      title: '任务',
      icon: CheckSquare,
      items: tasks,
      emptyText: '暂无任务',
      createButton: '新建任务',
    },
    workspace: {
      title: '概览',
      icon: FileText,
      items: [],
      emptyText: '',
      createButton: '',
    },
  };

  const config = viewConfig[activeView];
  const Icon = config.icon;

  if (loading && config.items.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (editorMode !== 'none' && selectedItemId) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-dark-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditorMode('none');
                setSelectedItemId(null);
              }}
              className="p-2 hover:bg-dark-800 rounded-lg text-dark-400 hover:text-dark-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            {editorMode === 'document' && (
              <span className="font-medium">
                {documents.find((d) => d.id === selectedItemId)?.title || '文档'}
              </span>
            )}
            {editorMode === 'whiteboard' && (
              <span className="font-medium">
                {whiteboards.find((w) => w.id === selectedItemId)?.title || '白板'}
              </span>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          {editorMode === 'document' && <DocumentEditor documentId={selectedItemId} />}
          {editorMode === 'whiteboard' && <WhiteboardEditor whiteboardId={selectedItemId} />}
        </div>
      </div>
    );
  }

  if (activeView === 'workspace') {
    return (
      <div className="h-full overflow-y-auto p-6">
        <h2 className="text-2xl font-bold mb-6">工作空间概览</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-dark-400">文档数量</p>
                  <p className="text-3xl font-bold text-primary-400">{documents.length}</p>
                </div>
                <FileText className="w-10 h-10 text-dark-600" />
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-dark-400">白板数量</p>
                  <p className="text-3xl font-bold text-primary-400">{whiteboards.length}</p>
                </div>
                <PenTool className="w-10 h-10 text-dark-600" />
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-dark-400">任务数量</p>
                  <p className="text-3xl font-bold text-primary-400">{tasks.length}</p>
                </div>
                <CheckSquare className="w-10 h-10 text-dark-600" />
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {documents.length > 0 && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary-400" />
                  最近文档
                </h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-2">
                  {documents.slice(0, 5).map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setSelectedItemId(doc.id);
                        setEditorMode('document');
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-dark-800 transition-colors"
                    >
                      <p className="font-medium text-sm">{doc.title}</p>
                      <p className="text-xs text-dark-500">
                        更新于 {formatRelativeDate(doc.updatedAt)}
                      </p>
                    </button>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {tasks.length > 0 && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-primary-400" />
                  任务概览
                </h3>
              </Card.Header>
              <Card.Body>
                <TaskBoard compact />
              </Card.Body>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Icon className="w-6 h-6 text-primary-400" />
          {config.title}
        </h2>
        {activeView !== 'workspace' && (
          <Button onClick={() => setCreatingNew(true)}>
            <Plus className="w-4 h-4 mr-2" />
            {config.createButton}
          </Button>
        )}
      </div>

      {creatingNew && (
        <Card className="mb-6">
          <Card.Body>
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder={`输入${config.title}名称...`}
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateItem();
                  if (e.key === 'Escape') {
                    setCreatingNew(false);
                    setNewItemName('');
                  }
                }}
                autoFocus
                className="flex-1 px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-dark-100 placeholder-dark-400 focus:outline-none focus:border-primary-500"
              />
              <Button onClick={handleCreateItem} disabled={!newItemName.trim()}>
                创建
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setCreatingNew(false);
                  setNewItemName('');
                }}
              >
                取消
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {activeView === 'tasks' ? (
        <div className="flex-1 overflow-hidden">
          <TaskBoard />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {config.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Icon className="w-16 h-16 text-dark-700 mb-4" />
              <p className="text-dark-400">{config.emptyText}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {config.items.map((item: any) => (
                <Card
                  key={item.id}
                  onClick={() => handleSelectItem(item.id)}
                  className="group relative"
                >
                  <Card.Body>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          {activeView === 'documents' && (
                            <FileText className="w-4 h-4 text-primary-400 flex-shrink-0" />
                          )}
                          {activeView === 'whiteboards' && (
                            <PenTool className="w-4 h-4 text-primary-400 flex-shrink-0" />
                          )}
                          <h3 className="font-medium truncate">{item.title}</h3>
                        </div>
                        <p className="text-xs text-dark-500">
                          更新于 {formatRelativeDate(item.updatedAt)}
                        </p>
                        {activeView === 'documents' && (
                          <p className="text-xs text-dark-500 mt-1">
                            版本 {item.version}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={(e) => handleDeleteItem(item.id, e)}
                        className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-dark-800 rounded text-dark-400 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
