import React, { useState } from 'react';
import { ExtractedDataResponse } from '../types';
import { Download, Table as TableIcon, Code, FileJson, AlertCircle, CheckCircle2, FileText, Globe } from 'lucide-react';
import { DataVisualizer } from './DataVisualizer';
import { translations } from '../translations';

interface ResultsViewProps {
  data: ExtractedDataResponse | null;
  t: typeof translations['en'];
}

type ViewMode = 'table' | 'json' | 'chart';

export const ResultsView: React.FC<ResultsViewProps> = ({ data, t }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  if (!data) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <TableIcon className="w-8 h-8 text-slate-300" />
        </div>
        <h3 className="text-lg font-medium text-slate-700 mb-2">{t.no_data_title}</h3>
        <p className="text-slate-500 max-w-xs text-sm">
          {t.no_data_desc}
        </p>
      </div>
    );
  }

  // Safe access to dataset with fallback
  const dataset = Array.isArray(data.dataset) ? data.dataset : [];
  const headers = dataset.length > 0 ? Object.keys(dataset[0]) : [];

  const downloadJSON = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "structured_data.json";
    link.click();
  };

  const downloadCSV = () => {
    if (dataset.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8," 
        + [
            headers.join(","), 
            ...dataset.map(row => headers.map(fieldName => JSON.stringify(row[fieldName] ?? "")).join(","))
          ].join("\n");
    
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "structured_data.csv";
    link.click();
  };
  
  // @ts-ignore - Grounding metadata might exist if added in service
  const groundingChunks = (data as any).groundingMetadata?.groundingChunks || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Header / Summary */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
          <div>
             <h3 className="font-semibold text-slate-800">{t.extraction_complete}</h3>
             <p className="text-sm text-slate-600">{data.summary}</p>
          </div>
        </div>
        
        {data.notes && (
          <div className="flex items-start gap-2 bg-amber-50 text-amber-800 p-3 rounded-md text-xs border border-amber-100 mb-4">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>{data.notes}</p>
          </div>
        )}
        
        {groundingChunks.length > 0 && (
          <div className="flex flex-col gap-1 bg-blue-50 text-blue-800 p-3 rounded-md text-xs border border-blue-100 mb-4">
             <div className="flex items-center gap-2 font-semibold">
                <Globe className="w-4 h-4" />
                <span>{t.sources}</span>
             </div>
             <ul className="list-disc list-inside pl-1 mt-1">
                {groundingChunks.map((chunk: any, i: number) => (
                    chunk.web ? (
                      <li key={i}>
                        <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {chunk.web.title}
                        </a>
                      </li>
                    ) : null
                ))}
             </ul>
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                viewMode === 'table' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <TableIcon className="w-4 h-4" /> {t.table}
            </button>
            <button
              onClick={() => setViewMode('chart')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                viewMode === 'chart' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="w-4 h-4" /> {t.visualize}
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                viewMode === 'json' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Code className="w-4 h-4" /> {t.json}
            </button>
          </div>

          <div className="flex gap-2">
            <button onClick={downloadJSON} className="p-2 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors" title={t.download_json}>
                <FileJson className="w-5 h-5" />
            </button>
            <button onClick={downloadCSV} className="p-2 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors" title={t.download_csv}>
                <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-hidden relative bg-white">
        
        {viewMode === 'table' && (
          <div className="h-full overflow-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  {headers.map((header) => (
                    <th key={header} className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                      {header.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dataset.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    {headers.map((header) => (
                      <td key={`${idx}-${header}`} className="px-6 py-3 text-sm text-slate-700 whitespace-nowrap">
                        {row[header] === null ? (
                          <span className="text-slate-400 italic">null</span>
                        ) : typeof row[header] === 'boolean' ? (
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${row[header] ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {String(row[header])}
                          </span>
                        ) : (
                          String(row[header])
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {viewMode === 'json' && (
          <div className="h-full overflow-auto custom-scrollbar p-4 bg-slate-50">
            <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}

        {viewMode === 'chart' && (
            <DataVisualizer data={dataset} t={t} />
        )}
      </div>
    </div>
  );
};