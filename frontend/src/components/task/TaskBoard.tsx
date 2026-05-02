'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import type { Task, TaskStatus, TaskPriority, UUID } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  taskStatusColors,
  taskStatusLabels,
  taskPriorityColors,
  taskPriorityLabels,
  formatRelativeDate,
} from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreVertical, Clock, Flag, Trash2, Edit2, Plus } from 'lucide-react';

const COLUMNS: TaskStatus[] = ['Todo', 'InProgress', 'Review', 'Done', 'Blocked'];

interface TaskBoardProps {
  compact?: boolean;
}

interface SortableTaskProps {
  task: Task;
  compact?: boolean;
}

function SortableTask({ task, compact }: SortableTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const { updateTask, deleteTask } = useAppStore();
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除此任务吗？')) {
      await deleteTask(task.id);
    }
    setShowMenu(false);
  };

  const handleSaveEdit = async () => {
    if (editTitle.trim()) {
      await updateTask(task.id, { title: editTitle });
    }
    setEditing(false);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2 py-1">
        <span className={`w-2 h-2 rounded-full ${taskStatusColors[task.status]}`} />
        <span className="text-sm truncate">{task.title}</span>
        <Flag className={`w-3 h-3 ml-auto ${taskPriorityColors[task.priority]}`} />
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <Card className="cursor-grab active:cursor-grabbing">
        <Card.Body className="py-3">
          <div className="flex items-start gap-2">
            <button
              {...attributes}
              {...listeners}
              className="mt-1 p-1 hover:bg-dark-800 rounded text-dark-500 hover:text-dark-300"
            >
              <GripVertical className="w-4 h-4" />
            </button>

            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') {
                        setEditing(false);
                        setEditTitle(task.title);
                      }
                    }}
                    autoFocus
                    className="flex-1 px-2 py-1 bg-dark-800 border border-dark-700 rounded text-sm focus:outline-none focus:border-primary-500"
                  />
                  <Button size="sm" onClick={handleSaveEdit}>
                    保存
                  </Button>
                </div>
              ) : (
                <>
                  <h4 className="font-medium text-sm mb-1">{task.title}</h4>
                  {task.description && (
                    <p className="text-xs text-dark-400 mb-2 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                </>
              )}

              <div className="flex items-center gap-3 text-xs text-dark-500">
                <span className={`inline-flex items-center gap-1 ${taskPriorityColors[task.priority]}`}>
                  <Flag className="w-3 h-3" />
                  {taskPriorityLabels[task.priority]}
                </span>
                {task.dueDate && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatRelativeDate(task.dueDate)}
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 hover:bg-dark-800 rounded text-dark-500 hover:text-dark-300 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-8 w-32 bg-dark-800 border border-dark-700 rounded-lg shadow-lg z-20">
                  <button
                    onClick={() => {
                      setEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-200 hover:bg-dark-700 rounded-t-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    编辑
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-dark-700 rounded-b-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                </div>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export function TaskBoard({ compact = false }: TaskBoardProps) {
  const { tasks, updateTask, createTask } = useAppStore();
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((task) => task.status === status);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as UUID;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (COLUMNS.includes(over.id as TaskStatus)) {
      const newStatus = over.id as TaskStatus;
      await updateTask(taskId, { status: newStatus });
      return;
    }

    const targetTask = tasks.find((t) => t.id === over.id);
    if (!targetTask || targetTask.status !== task.status) {
      if (targetTask) {
        await updateTask(taskId, { status: targetTask.status });
      }
      return;
    }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;
    await createTask(newTaskTitle, newTaskDesc || undefined);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setShowNewTask(false);
  };

  if (compact) {
    return (
      <div className="space-y-2">
        {COLUMNS.slice(0, 4).map((status) => {
          const statusTasks = getTasksByStatus(status);
          if (statusTasks.length === 0) return null;

          return (
            <div key={status} className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${taskStatusColors[status]}`} />
                <span className="text-xs font-medium text-dark-400">
                  {taskStatusLabels[status]}
                </span>
                <span className="text-xs text-dark-500">({statusTasks.length})</span>
              </div>
              <div className="pl-4 space-y-1">
                {statusTasks.map((task) => (
                  <SortableTask key={task.id} task={task} compact />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowNewTask(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            新建任务
          </Button>
        </div>
        <p className="text-xs text-dark-500">
          拖拽任务卡片到不同列来更改状态
        </p>
      </div>

      {showNewTask && (
        <Card className="mb-4">
          <Card.Body>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="任务标题"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) handleCreateTask();
                }}
                autoFocus
                className="w-full px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-dark-100 placeholder-dark-400 focus:outline-none focus:border-primary-500"
              />
              <textarea
                placeholder="任务描述 (可选)"
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-dark-100 placeholder-dark-400 focus:outline-none focus:border-primary-500 resize-none"
              />
              <div className="flex gap-2">
                <Button onClick={handleCreateTask} disabled={!newTaskTitle.trim()}>
                  创建
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowNewTask(false);
                    setNewTaskTitle('');
                    setNewTaskDesc('');
                  }}
                >
                  取消
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-4 min-w-max h-full pb-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            {COLUMNS.map((status) => {
              const statusTasks = getTasksByStatus(status);

              return (
                <div
                  key={status}
                  className="flex-1 min-w-72 max-w-80 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${taskStatusColors[status]}`} />
                      <h3 className="font-semibold text-sm">{taskStatusLabels[status]}</h3>
                      <span className="text-xs text-dark-500 bg-dark-800 px-2 py-0.5 rounded-full">
                        {statusTasks.length}
                      </span>
                    </div>
                  </div>

                  <SortableContext
                    items={statusTasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div
                      className="flex-1 space-y-2 p-2 bg-dark-900/50 rounded-xl min-h-32"
                      id={status}
                    >
                      {statusTasks.map((task) => (
                        <SortableTask key={task.id} task={task} />
                      ))}
                    </div>
                  </SortableContext>
                </div>
              );
            })}
          </DndContext>
        </div>
      </div>
    </div>
  );
}
