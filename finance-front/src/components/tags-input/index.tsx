/* eslint-disable @typescript-eslint/no-explicit-any */
import Tagify from '@yaireo/tagify';
import '@yaireo/tagify/dist/tagify.css';
import { useEffect, useRef } from 'react';
import './tagify.css';

interface TagData {
  value: string;
  [key: string]: any;
}

export function TagsInput({
  value = [],
  onChange,
}: {
  value?: string[];
  onChange?: (tags: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const tagifyRef = useRef<Tagify<TagData>>(null);

  useEffect(() => {
    if (!inputRef.current) return;

    tagifyRef.current = new Tagify<TagData>(inputRef.current, {
      classNames: {
        tag: 'my-tag',
        tagText: 'text-xs',
        tagX: 'my-remove-btn',
      },
      placeholder: 'Digite uma tag...',
      whitelist: [],
      enforceWhitelist: false,
    });

    tagifyRef.current.on('change', (e: any) => {
      const tags = e.detail.tagify.value.map((t: TagData) => t.value);
      onChange?.(tags);
    });

    return () => {
      tagifyRef.current?.destroy();
    };
  }, [onChange]);

  useEffect(() => {
    if (tagifyRef.current) {
      tagifyRef.current.loadOriginalValues(value);
    }
  }, [value]);

  return (
    <input
      ref={inputRef}
      defaultValue={value}
      className="w-full border rounded-md border-slate-300! bg-slate-50  !placeholder:text-slate-800 text-slate-700"
    />
  );
}
