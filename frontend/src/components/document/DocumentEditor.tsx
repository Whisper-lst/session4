'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useAppStore } from '@/store/appStore';
import type { UUID, Document } from '@/types';
import { Button } from '@/components/ui/Button';
import { Save, Loader2 } from 'lucide-react';
import { documentApi } from '@/lib/api';

const ReactQuill = dynamic(
  () => import('react-quill'),
  { ssr: false }
);

interface DocumentEditorProps {
  documentId: UUID;
}

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    [{ font: [] }],
    [{ size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    ['link', 'image', 'video'],
    ['blockquote', 'code-block'],
    ['clean'],
  ],
};

export function DocumentEditor({ documentId }: DocumentEditorProps) {
  const [document, setDocument] = useState<Document | null>(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadDocument();
  }, [documentId]);

  const loadDocument = async () => {
    setLoading(true);
    try {
      const doc = await documentApi.get(documentId);
      setDocument(doc);
      setContent(doc.content);
      setTitle(doc.title);
    } catch (error) {
      console.error('Failed to load document:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    scheduleAutoSave();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    scheduleAutoSave();
  };

  const scheduleAutoSave = () => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }
    autoSaveTimer.current = setTimeout(() => {
      saveDocument();
    }, 2000);
  };

  const saveDocument = async () => {
    if (!document) return;
    setSaving(true);
    try {
      const updated = await documentApi.update(documentId, {
        title,
        content,
      });
      setDocument(updated);
    } catch (error) {
      console.error('Failed to save document:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-4" />
          <p className="text-dark-400">加载文档中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-dark-900">
      <div className="flex items-center justify-between px-8 py-3 border-b border-dark-800">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="文档标题"
          className="text-xl font-semibold bg-transparent border-none focus:outline-none text-dark-100 placeholder-dark-500 w-full"
        />
        <Button onClick={saveDocument} disabled={saving} size="sm">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              保存
            </>
          )}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-6">
          <div className="bg-dark-850 rounded-lg p-8 min-h-[calc(100vh-200px)]">
            <style jsx global>{`
              .ql-container {
                font-family: inherit;
                font-size: 16px;
              }
              .ql-editor {
                min-height: 400px;
                padding: 0;
              }
              .ql-editor.ql-blank::before {
                color: #64748b;
                font-style: normal;
              }
              .ql-toolbar {
                background-color: #1e293b;
                border: 1px solid #334155 !important;
                border-radius: 0.5rem 0.5rem 0 0;
              }
              .ql-container {
                border: 1px solid #334155 !important;
                border-top: none !important;
                border-radius: 0 0 0.5rem 0.5rem;
                background-color: #0f172a;
              }
              .ql-stroke {
                stroke: #94a3b8 !important;
              }
              .ql-fill {
                fill: #94a3b8 !important;
              }
              .ql-picker-label {
                color: #94a3b8 !important;
              }
              .ql-editor {
                color: #f1f5f9;
              }
              .ql-editor h1, .ql-editor h2, .ql-editor h3, .ql-editor h4, .ql-editor h5, .ql-editor h6 {
                color: #f8fafc;
              }
              .ql-editor a {
                color: #38bdf8;
              }
              .ql-editor blockquote {
                border-left: 4px solid #334155;
                color: #94a3b8;
              }
              .ql-editor code, .ql-editor pre {
                background-color: #1e293b;
                border-radius: 0.25rem;
              }
            `}</style>
            <ReactQuill
              theme="snow"
              value={content}
              onChange={handleContentChange}
              modules={modules}
              placeholder="开始写作..."
            />
          </div>

          {document && (
            <div className="mt-4 flex items-center justify-between text-xs text-dark-500">
              <span>版本 {document.version}</span>
              <span>最后更新于 {new Date(document.updatedAt).toLocaleString('zh-CN')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
