import React, { useMemo, lazy, Suspense } from 'react';
import 'react-quill/dist/quill.snow.css';

// Lazy load ReactQuill using React's lazy
const ReactQuill = lazy(() => import('react-quill'));

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ content, onChange, placeholder, className = '' }: RichTextEditorProps) {
  console.log('[RichTextEditor] Rendering with content length:', content?.length || 0);

  // Toolbar configuration
  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ font: [] }],
        [{ size: ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ color: [] }, { background: [] }],
        [{ script: 'sub' }, { script: 'super' }],
        [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
        [{ align: [] }],
        ['blockquote', 'code-block'],
        ['link'],
        ['clean'],
      ],
      clipboard: {
        // Strip formatting when pasting
        matchVisual: false,
      },
    }),
    []
  );

  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'strike',
    'color',
    'background',
    'script',
    'list',
    'bullet',
    'indent',
    'align',
    'blockquote',
    'code-block',
    'link',
  ];

  const handleChange = (value: string) => {
    console.log('[RichTextEditor] Content changed, new length:', value?.length || 0);
    onChange(value);
  };

  return (
    <div className={`rich-text-editor-wrapper ${className}`}>
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
            <span className="text-gray-500 dark:text-gray-400">Loading editor...</span>
          </div>
        }
      >
        <ReactQuill
          theme="snow"
          value={content || ''}
          onChange={handleChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder || 'Enter text...'}
          className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-md"
        />
      </Suspense>
      <style jsx global>{`
        /* Rich Text Editor Styling */
        .rich-text-editor-wrapper .ql-container {
          min-height: 200px;
          font-size: 14px;
          border-bottom-left-radius: 0.375rem;
          border-bottom-right-radius: 0.375rem;
        }

        .rich-text-editor-wrapper .ql-editor {
          min-height: 200px;
          max-height: 400px;
          overflow-y: auto;
        }

        .rich-text-editor-wrapper .ql-toolbar {
          border-top-left-radius: 0.375rem;
          border-top-right-radius: 0.375rem;
          background: #f8f9fa;
          border: 1px solid #e2e8f0;
        }

        .rich-text-editor-wrapper .ql-container {
          border: 1px solid #e2e8f0;
          border-top: none;
        }

        /* Dark mode styles */
        .dark .rich-text-editor-wrapper .ql-toolbar {
          background: #374151;
          border-color: #4b5563;
        }

        .dark .rich-text-editor-wrapper .ql-container {
          background: #1f2937;
          border-color: #4b5563;
          color: #f3f4f6;
        }

        .dark .rich-text-editor-wrapper .ql-editor {
          color: #f3f4f6;
        }

        .dark .rich-text-editor-wrapper .ql-editor.ql-blank::before {
          color: #9ca3af;
        }

        /* Toolbar icons in dark mode */
        .dark .rich-text-editor-wrapper .ql-stroke {
          stroke: #d1d5db;
        }

        .dark .rich-text-editor-wrapper .ql-fill {
          fill: #d1d5db;
        }

        .dark .rich-text-editor-wrapper .ql-picker-label {
          color: #d1d5db;
        }

        .dark .rich-text-editor-wrapper .ql-picker-options {
          background-color: #374151;
          border-color: #4b5563;
        }

        /* Hover states */
        .rich-text-editor-wrapper .ql-toolbar button:hover,
        .rich-text-editor-wrapper .ql-toolbar button:focus {
          color: #3b82f6;
        }

        .rich-text-editor-wrapper .ql-toolbar button:hover .ql-stroke,
        .rich-text-editor-wrapper .ql-toolbar button:focus .ql-stroke {
          stroke: #3b82f6;
        }

        .rich-text-editor-wrapper .ql-toolbar button:hover .ql-fill,
        .rich-text-editor-wrapper .ql-toolbar button:focus .ql-fill {
          fill: #3b82f6;
        }

        /* Active state */
        .rich-text-editor-wrapper .ql-toolbar button.ql-active {
          color: #3b82f6;
        }

        .rich-text-editor-wrapper .ql-toolbar button.ql-active .ql-stroke {
          stroke: #3b82f6;
        }

        .rich-text-editor-wrapper .ql-toolbar button.ql-active .ql-fill {
          fill: #3b82f6;
        }

        /* Scrollbar styling */
        .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar {
          width: 8px;
        }

        .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }

        .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }

        .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        .dark .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-track {
          background: #374151;
        }

        .dark .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-thumb {
          background: #4b5563;
        }

        .dark .rich-text-editor-wrapper .ql-editor::-webkit-scrollbar-thumb:hover {
          background: #6b7280;
        }
      `}</style>
    </div>
  );
}
