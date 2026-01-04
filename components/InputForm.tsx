import React, { useState, useRef } from 'react';
import { Database, Upload, X, Mic, Image as ImageIcon, Sparkles } from 'lucide-react';
import { Attachment } from '../types';
import { translations } from '../translations';

interface InputFormProps {
  onProcess: (text: string, attachments: Attachment[], hint: string) => void;
  isLoading: boolean;
  t: typeof translations['en'];
}

export const InputForm: React.FC<InputFormProps> = ({ onProcess, isLoading, t }) => {
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && attachments.length === 0) return;
    onProcess(text, attachments, hint);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Cast explicitly to File[] to avoid 'unknown[]' inference issues
      const files = Array.from(e.target.files) as File[];
      processFiles(files);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFiles = (files: File[]) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        
        setAttachments(prev => [...prev, {
          mimeType: file.type,
          data: base64Data,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const loadSample = () => {
    // Load localized sample text
    setText(t.sample_text);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Database className="w-5 h-5 text-brand-600" />
          {t.input_title}
        </h2>
        <button
          type="button"
          onClick={loadSample}
          className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:bg-brand-50 px-3 py-1.5 rounded-md transition-colors"
        >
          {t.load_sample}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
        <div className="flex-grow mb-4 flex flex-col gap-4">
          <textarea
            className="w-full flex-grow p-4 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-500 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 resize-none font-mono text-sm leading-relaxed transition-all min-h-[150px]"
            placeholder={t.input_placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
          />

          {/* Attachments Area */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((att, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 border border-slate-200">
                  {att.mimeType.startsWith('image/') ? (
                    <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-red-500" />
                  )}
                  <span className="max-w-[100px] truncate">{att.name}</span>
                  <button type="button" onClick={() => removeAttachment(idx)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
              accept="image/*,audio/*"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors w-full justify-center border-dashed"
            >
              <Upload className="w-4 h-4" />
              {t.upload_button}
            </button>
            <p className="text-center text-xs text-slate-400 mt-1">{t.supports_text}</p>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
             {t.hint_label}
          </label>
          <input
            type="text"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-500 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 text-sm transition-all"
            placeholder={t.hint_placeholder}
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={(!text.trim() && attachments.length === 0) || isLoading}
          className={`
            w-full flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-medium text-white shadow-md transition-all
            ${(!text.trim() && attachments.length === 0) || isLoading 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-brand-600 hover:bg-brand-700 hover:shadow-lg active:scale-[0.99]'}
          `}
        >
          {isLoading ? (
            <>
              <Sparkles className="w-5 h-5 animate-spin" />
              {t.processing}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              {t.process_button}
            </>
          )}
        </button>
      </form>
    </div>
  );
};