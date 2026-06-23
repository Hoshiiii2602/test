import React, { useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const TOOLBAR = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['link', 'blockquote'],
  ['clean'],
];

export default function RichTextEditor({ value, onChange, placeholder = 'Nhập nội dung...', minHeight = 180 }) {
  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid hsl(var(--border))' }}>
      <style>{`
        .ql-toolbar.ql-snow {
          border: none;
          border-bottom: 1px solid hsl(var(--border));
          background: hsl(var(--muted));
          padding: 6px 8px;
          flex-wrap: wrap;
        }
        .ql-container.ql-snow {
          border: none;
          font-family: inherit;
          font-size: 14px;
        }
        .ql-editor {
          min-height: ${minHeight}px;
          padding: 12px 14px;
          color: hsl(var(--foreground));
        }
        .ql-editor.ql-blank::before {
          color: hsl(var(--muted-foreground));
          font-style: normal;
          font-size: 14px;
        }
        .ql-picker-label, .ql-stroke { stroke: hsl(var(--foreground)); }
        .ql-fill { fill: hsl(var(--foreground)); }
        .ql-picker-label { color: hsl(var(--foreground)); }
        .ql-toolbar button:hover .ql-stroke,
        .ql-toolbar button.ql-active .ql-stroke { stroke: hsl(var(--secondary)); }
        .ql-toolbar button:hover .ql-fill,
        .ql-toolbar button.ql-active .ql-fill { fill: hsl(var(--secondary)); }
        .ql-toolbar button:hover,
        .ql-toolbar button.ql-active { color: hsl(var(--secondary)); }
      `}</style>
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        modules={{ toolbar: TOOLBAR }}
      />
    </div>
  );
}