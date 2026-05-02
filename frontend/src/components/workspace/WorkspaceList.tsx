import { useAppStore } from '@/store/appStore';
import type { Workspace, UUID } from '@/types';
import { Folder, Trash2, MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface WorkspaceListProps {
  workspaces: Workspace[];
  currentWorkspaceId: UUID | null;
  onSelect: (id: UUID | null) => void;
}

export function WorkspaceList({
  workspaces,
  currentWorkspaceId,
  onSelect,
}: WorkspaceListProps) {
  const { deleteWorkspace } = useAppStore();
  const [contextMenuId, setContextMenuId] = useState<UUID | null>(null);

  const handleDelete = async (id: UUID, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除此工作空间及其所有内容吗？')) {
      await deleteWorkspace(id);
      if (currentWorkspaceId === id) {
        onSelect(null);
      }
    }
    setContextMenuId(null);
  };

  if (workspaces.length === 0) {
    return (
      <p className="text-sm text-dark-500 text-center py-4">
        暂无工作空间
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {workspaces.map((workspace) => (
        <div key={workspace.id} className="relative group">
          <button
            onClick={() => onSelect(workspace.id)}
            className={cn(
              'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
              currentWorkspaceId === workspace.id
                ? 'bg-primary-600/20 text-primary-400 border border-primary-600/30'
                : 'text-dark-300 hover:bg-dark-800'
            )}
          >
            <Folder className="w-4 h-4 flex-shrink-0" />
            <span className="truncate text-sm">{workspace.name}</span>
          </button>
          
          <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setContextMenuId(contextMenuId === workspace.id ? null : workspace.id);
              }}
              className="p-1 hover:bg-dark-700 rounded text-dark-400 hover:text-dark-200"
            >
              <MoreVertical className="w-3 h-3" />
            </button>
          </div>

          {contextMenuId === workspace.id && (
            <div className="absolute right-0 top-8 w-40 bg-dark-800 border border-dark-700 rounded-lg shadow-lg z-10">
              <button
                onClick={(e) => handleDelete(workspace.id, e)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-dark-700 rounded-t-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                删除
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
