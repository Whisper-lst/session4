'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { UUID, WhiteboardElement, ElementType } from '@/types';
import { whiteboardApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Square, Circle, Minus, Type, ArrowUp, PenTool, StickyNote, MousePointer2, Trash2, Save, Loader2, Undo2, Redo2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface WhiteboardEditorProps {
  whiteboardId: UUID;
}

const elementTypes: { type: ElementType; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
  { type: 'Rectangle', icon: Square, label: '矩形' },
  { type: 'Circle', icon: Circle, label: '圆形' },
  { type: 'Line', icon: Minus, label: '直线' },
  { type: 'Arrow', icon: ArrowUp, label: '箭头' },
  { type: 'Text', icon: Type, label: '文本' },
  { type: 'StickyNote', icon: StickyNote, label: '便签' },
  { type: 'FreeDraw', icon: PenTool, label: '画笔' },
];

export function WhiteboardEditor({ whiteboardId }: WhiteboardEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [elements, setElements] = useState<WhiteboardElement[]>([]);
  const [selectedTool, setSelectedTool] = useState<ElementType | 'Select'>('Select');
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [strokeColor, setStrokeColor] = useState('#38bdf8');
  const [fillColor, setFillColor] = useState('transparent');

  useEffect(() => {
    loadElements();
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [whiteboardId]);

  useEffect(() => {
    drawCanvas();
  }, [elements, selectedElement, canvasSize]);

  const updateCanvasSize = () => {
    const container = canvasRef.current?.parentElement;
    if (container) {
      setCanvasSize({
        width: container.clientWidth,
        height: container.clientHeight,
      });
    }
  };

  const loadElements = async () => {
    try {
      const data = await whiteboardApi.listElements(whiteboardId);
      setElements(data);
    } catch (error) {
      console.error('Failed to load whiteboard elements:', error);
    } finally {
      setLoading(false);
    }
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

    // Draw grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    const gridSize = 20;
    for (let x = 0; x <= canvasSize.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasSize.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvasSize.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasSize.width, y);
      ctx.stroke();
    }

    // Draw elements
    elements.forEach((el) => {
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = fillColor;
      ctx.lineWidth = 2;

      if (el.id === selectedElement) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#f59e0b';
      }

      switch (el.elementType) {
        case 'Rectangle':
          if (fillColor !== 'transparent') {
            ctx.fillRect(el.x, el.y, el.width, el.height);
          }
          ctx.strokeRect(el.x, el.y, el.width, el.height);
          break;

        case 'Circle':
          ctx.beginPath();
          const radiusX = el.width / 2;
          const radiusY = el.height / 2;
          const centerX = el.x + radiusX;
          const centerY = el.y + radiusY;
          ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
          if (fillColor !== 'transparent') {
            ctx.fill();
          }
          ctx.stroke();
          break;

        case 'Line':
        case 'Arrow':
          ctx.beginPath();
          ctx.moveTo(el.x, el.y);
          ctx.lineTo(el.x + el.width, el.y + el.height);
          ctx.stroke();

          if (el.elementType === 'Arrow') {
            const angle = Math.atan2(el.height, el.width);
            const arrowLength = 15;
            const arrowAngle = Math.PI / 6;

            ctx.beginPath();
            ctx.moveTo(el.x + el.width, el.y + el.height);
            ctx.lineTo(
              el.x + el.width - arrowLength * Math.cos(angle - arrowAngle),
              el.y + el.height - arrowLength * Math.sin(angle - arrowAngle)
            );
            ctx.moveTo(el.x + el.width, el.y + el.height);
            ctx.lineTo(
              el.x + el.width - arrowLength * Math.cos(angle + arrowAngle),
              el.y + el.height - arrowLength * Math.sin(angle + arrowAngle)
            );
            ctx.stroke();
          }
          break;

        case 'FreeDraw':
          if (el.data && el.data.points && Array.isArray(el.data.points)) {
            const points = el.data.points as { x: number; y: number }[];
            if (points.length > 0) {
              ctx.beginPath();
              ctx.moveTo(points[0].x, points[0].y);
              points.forEach((p, i) => {
                if (i > 0) ctx.lineTo(p.x, p.y);
              });
              ctx.stroke();
            }
          }
          break;

        case 'Text':
          ctx.fillStyle = el.id === selectedElement ? '#f59e0b' : '#f1f5f9';
          ctx.font = '14px system-ui';
          ctx.fillText(el.data.text || '文本', el.x, el.y + 14);
          break;

        case 'StickyNote':
          const noteColors = ['#fef08a', '#fda4af', '#a5f3fc', '#bbf7d0', '#c4b5fd'];
          const colorIndex = parseInt(el.id.slice(0, 2), 16) % noteColors.length;
          ctx.fillStyle = noteColors[colorIndex];
          ctx.fillRect(el.x, el.y, el.width || 150, el.height || 120);
          ctx.strokeStyle = '#00000020';
          ctx.strokeRect(el.x, el.y, el.width || 150, el.height || 120);
          
          ctx.fillStyle = '#1e293b';
          ctx.font = '12px system-ui';
          const text = el.data.text || '便签内容...';
          const maxWidth = (el.width || 150) - 16;
          const words = text.split(' ');
          let line = '';
          let lineY = el.y + 20;
          
          words.forEach((word) => {
            const testLine = line + word + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line !== '') {
              ctx.fillText(line, el.x + 8, lineY);
              line = word + ' ';
              lineY += 16;
            } else {
              line = testLine;
            }
          });
          ctx.fillText(line, el.x + 8, lineY);
          break;
      }

      ctx.restore();
    });

    // Draw current path (for free draw)
    if (currentPath.length > 0) {
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      currentPath.forEach((p, i) => {
        if (i > 0) ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();
    }
  }, [elements, selectedElement, canvasSize, currentPath, strokeColor, fillColor]);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e);
    setStartPos(pos);
    setIsDrawing(true);

    if (selectedTool === 'Select') {
      const clicked = [...elements].reverse().find((el) => {
        if (['Rectangle', 'Circle', 'StickyNote'].includes(el.elementType)) {
          return pos.x >= el.x && pos.x <= el.x + el.width &&
                 pos.y >= el.y && pos.y <= el.y + el.height;
        }
        return false;
      });
      setSelectedElement(clicked?.id || null);
      return;
    }

    if (selectedTool === 'FreeDraw') {
      setCurrentPath([pos]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);

    if (selectedTool === 'FreeDraw') {
      setCurrentPath((prev) => [...prev, pos]);
    }
  };

  const handleMouseUp = async (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || selectedTool === 'Select') {
      setIsDrawing(false);
      return;
    }

    const endPos = getMousePos(e);
    const width = Math.abs(endPos.x - startPos.x) || (selectedTool === 'FreeDraw' ? 0 : 50);
    const height = Math.abs(endPos.y - startPos.y) || (selectedTool === 'FreeDraw' ? 0 : 50);
    const x = Math.min(startPos.x, endPos.x);
    const y = Math.min(startPos.y, endPos.y);

    const newElement: Partial<WhiteboardElement> = {
      whiteboardId,
      elementType: selectedTool as ElementType,
      x: selectedTool === 'FreeDraw' ? startPos.x : x,
      y: selectedTool === 'FreeDraw' ? startPos.y : y,
      width,
      height,
      data: selectedTool === 'FreeDraw' 
        ? { points: [...currentPath, endPos] }
        : selectedTool === 'Text'
        ? { text: '文本' }
        : selectedTool === 'StickyNote'
        ? { text: '便签内容...' }
        : {},
      zIndex: elements.length,
    };

    setSaving(true);
    try {
      const created = await whiteboardApi.createElement(whiteboardId, {
        elementType: newElement.elementType as ElementType,
        x: newElement.x!,
        y: newElement.y!,
        width: newElement.width!,
        height: newElement.height!,
        data: newElement.data!,
        zIndex: newElement.zIndex!,
      });
      setElements((prev) => [...prev, created]);
    } catch (error) {
      console.error('Failed to create element:', error);
    } finally {
      setSaving(false);
    }

    setIsDrawing(false);
    setCurrentPath([]);
  };

  const handleDeleteSelected = async () => {
    if (!selectedElement) return;
    try {
      await whiteboardApi.deleteElement(whiteboardId, selectedElement);
      setElements((prev) => prev.filter((el) => el.id !== selectedElement));
      setSelectedElement(null);
    } catch (error) {
      console.error('Failed to delete element:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="h-full flex bg-dark-950">
      <div className="w-16 bg-dark-900 border-r border-dark-800 flex flex-col items-center py-4 gap-2">
        <button
          onClick={() => setSelectedTool('Select')}
          className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
            selectedTool === 'Select'
              ? 'bg-primary-600 text-white'
              : 'text-dark-400 hover:bg-dark-800'
          }`}
          title="选择"
        >
          <MousePointer2 className="w-5 h-5" />
        </button>

        <div className="w-8 h-px bg-dark-800 my-2" />

        {elementTypes.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => setSelectedTool(type)}
            className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
              selectedTool === type
                ? 'bg-primary-600 text-white'
                : 'text-dark-400 hover:bg-dark-800'
            }`}
            title={label}
          >
            <Icon className="w-5 h-5" />
          </button>
        ))}

        <div className="w-8 h-px bg-dark-800 my-2" />

        <button
          onClick={handleDeleteSelected}
          disabled={!selectedElement}
          className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
            selectedElement
              ? 'text-red-400 hover:bg-dark-800'
              : 'text-dark-600 cursor-not-allowed'
          }`}
          title="删除选中"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 relative">
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <div className="flex items-center gap-2 bg-dark-900 px-3 py-2 rounded-lg border border-dark-800">
            <label className="text-xs text-dark-400">边框</label>
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer bg-transparent"
            />
          </div>
          <div className="flex items-center gap-2 bg-dark-900 px-3 py-2 rounded-lg border border-dark-800">
            <label className="text-xs text-dark-400">填充</label>
            <input
              type="color"
              value={fillColor === 'transparent' ? '#000000' : fillColor}
              onChange={(e) => setFillColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer bg-transparent"
            />
            <button
              onClick={() => setFillColor('transparent')}
              className="text-xs text-dark-400 hover:text-dark-200"
            >
              无
            </button>
          </div>
        </div>

        <div className="w-full h-full overflow-hidden">
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              setIsDrawing(false);
              setCurrentPath([]);
            }}
            className="cursor-crosshair"
          />
        </div>

        {saving && (
          <div className="absolute bottom-4 right-4 bg-dark-900 px-3 py-2 rounded-lg border border-dark-800 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
            <span className="text-sm text-dark-400">保存中...</span>
          </div>
        )}
      </div>
    </div>
  );
}
