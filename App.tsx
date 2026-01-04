import React, { useState } from 'react';
import { InputForm } from './components/InputForm';
import { ResultsView } from './components/ResultsView';
import { ExtractedDataResponse, ProcessingStatus, Attachment } from './types';
import { processUnstructuredData } from './services/geminiService';
import { Layers, Bot, Globe } from 'lucide-react';
import { translations, LanguageCode } from './translations';

const App: React.FC = () => {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [data, setData] = useState<ExtractedDataResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');

  const t = translations[language];

  const handleProcess = async (text: string, attachments: Attachment[], hint: string) => {
    setStatus(ProcessingStatus.PROCESSING);
    setErrorMessage(null);
    setData(null);

    try {
      const result = await processUnstructuredData(text, attachments, hint, language);
      setData(result);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (error: any) {
      console.error(error);
      setStatus(ProcessingStatus.ERROR);
      setErrorMessage(error.message || "An unknown error occurred while processing data.");
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as LanguageCode);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-brand-600 p-1.5 rounded-lg text-white">
              <Layers className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">{t.app_title}<span className="text-brand-600">AI</span></h1>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <div className="hidden sm:flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-brand-500" />
              <span>{t.powered_by}</span>
            </div>
            
            <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                <Globe className="w-4 h-4 text-slate-400" />
                <select 
                    value={language} 
                    onChange={handleLanguageChange}
                    className="bg-transparent text-slate-700 text-sm focus:outline-none cursor-pointer font-medium"
                >
                    <option value="en">English</option>
                    <option value="tr">Türkçe</option>
                    <option value="de">Deutsch</option>
                    <option value="ar">العربية</option>
                    <option value="zh">中文</option>
                </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
          
          {/* Left Column: Input */}
          <div className="h-full min-h-[500px]">
            <InputForm 
              onProcess={handleProcess} 
              isLoading={status === ProcessingStatus.PROCESSING}
              t={t}
            />
          </div>

          {/* Right Column: Output */}
          <div className="h-full min-h-[500px]">
             {status === ProcessingStatus.ERROR ? (
               <div className="bg-red-50 border border-red-200 rounded-xl p-6 h-full flex items-center justify-center flex-col text-center">
                 <div className="bg-red-100 p-3 rounded-full mb-3">
                   <Bot className="w-8 h-8 text-red-600" />
                 </div>
                 <h3 className="text-lg font-semibold text-red-800">{t.processing_failed}</h3>
                 <p className="text-red-600 mt-1 max-w-sm">{errorMessage}</p>
                 <button 
                   onClick={() => setStatus(ProcessingStatus.IDLE)}
                   className="mt-4 px-4 py-2 bg-white border border-red-200 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                 >
                   {t.try_again}
                 </button>
               </div>
             ) : (
               <ResultsView data={data} t={t} />
             )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
