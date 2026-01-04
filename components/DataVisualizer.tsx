import React, { useMemo } from 'react';
import { DataRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { translations } from '../translations';

interface DataVisualizerProps {
  data: DataRecord[];
  t: typeof translations['en'];
}

const COLORS = ['#0ea5e9', '#0284c7', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];

export const DataVisualizer: React.FC<DataVisualizerProps> = ({ data, t }) => {

  const config = useMemo(() => {
    // Safety check: Ensure data is an array before checking length
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    const firstRow = data[0];
    const keys = Object.keys(firstRow);
    
    // Attempt to find a suitable X-Axis (Dates, Names, IDs)
    // We add multilingual keywords to support the translated keys
    const dateKeywords = ['date', 'time', 'tarih', 'zaman', 'datum', 'zeit', 'التاريخ', 'الوقت', '日期', '时间'];
    const nameKeywords = ['name', 'isim', 'ad', 'kunden', 'الاسم', '名称', 'customer', 'müşteri', 'kunde', 'العميل', '客户'];
    const idKeywords = ['id', 'no', 'code', 'kod', 'nummer', 'رقم', '代码'];

    // Priority: 'date' like -> 'name' like -> 'id' like -> or just the first string column
    let xAxisKey = keys.find(k => dateKeywords.some(w => k.toLowerCase().includes(w))) ||
                   keys.find(k => nameKeywords.some(w => k.toLowerCase().includes(w))) ||
                   keys.find(k => idKeywords.some(w => k.toLowerCase().includes(w))) ||
                   keys.find(k => typeof firstRow[k] === 'string');
    
    // If no string column, fall back to index (which we handle in map)
    if (!xAxisKey) xAxisKey = 'index';

    // Find numeric keys for plotting
    const numericKeys = keys.filter(k => {
      const val = firstRow[k];
      return typeof val === 'number' && !idKeywords.some(w => k.toLowerCase().includes(w));
    });

    return { xAxisKey, numericKeys };
  }, [data]);

  if (!config || config.numericKeys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
        <p>{t.no_numeric_data}</p>
        <span className="text-xs opacity-75 mt-2">{t.numeric_hint}</span>
      </div>
    );
  }

  // Transform data if needed (e.g., adding index if no good X axis)
  // Ensure data is mapped correctly even if we fell back to 'index'
  const chartData = data.map((item, idx) => ({
    ...item,
    index: `${t.record} ${idx + 1}`
  }));
  
  const finalXAxisKey = config.xAxisKey || 'index';

  return (
    <div className="w-full h-full p-6 flex flex-col">
       <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
         {t.analysis_title}: {config.numericKeys.join(" & ")} {t.by} {finalXAxisKey}
       </h4>
       <div className="flex-grow min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
            >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
                dataKey={finalXAxisKey} 
                stroke="#64748b" 
                fontSize={12} 
                tickMargin={10}
                angle={-45}
                textAnchor="end"
            />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: '#f8fafc' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            {config.numericKeys.map((key, index) => (
                <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} maxBarSize={60} />
            ))}
            </BarChart>
        </ResponsiveContainer>
       </div>
    </div>
  );
};