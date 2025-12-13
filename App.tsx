import React, { useState } from 'react';
import { Language, AppState, Correction } from './types';
import { checkGrammar, getSmartSuggestions, rewriteText, summarizeText, translateText } from './services/geminiService';
import { WandIcon, CheckIcon, SparklesIcon, LanguageIcon, AlertTriangleIcon, CopyIcon, RefreshIcon, TrashIcon, ToolsIcon, FileTextIcon, TranslateIcon } from './components/Icons';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    text: '',
    language: Language.PERSIAN,
    corrections: [],
    suggestions: [],
    isAnalyzing: false,
    isSuggesting: false,
    error: null,
  });

  const [activeTab, setActiveTab] = useState<'corrections' | 'suggestions' | 'tools'>('corrections');
  const [toolResult, setToolResult] = useState<{title: string, content: string} | null>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({ ...prev, text: e.target.value, error: null }));
  };

  const handleAnalyze = async () => {
    if (!state.text.trim()) return;

    setState(prev => ({ ...prev, isAnalyzing: true, corrections: [], error: null }));
    setActiveTab('corrections');
    setToolResult(null);

    try {
      const corrections = await checkGrammar(state.text, state.language);
      setState(prev => ({ ...prev, corrections, isAnalyzing: false }));
    } catch (error) {
      setState(prev => ({ ...prev, isAnalyzing: false, error: "Connection error. Please try again." }));
    }
  };

  const handleSuggest = async () => {
    if (!state.text.trim()) return;

    setState(prev => ({ ...prev, isSuggesting: true, suggestions: [], error: null }));
    setActiveTab('suggestions');
    setToolResult(null);

    try {
      const suggestions = await getSmartSuggestions(state.text, state.language);
      setState(prev => ({ ...prev, suggestions, isSuggesting: false }));
    } catch (error) {
      setState(prev => ({ ...prev, isSuggesting: false, error: "Could not fetch suggestions." }));
    }
  };

  const handleToolAction = async (action: 'rewrite' | 'summarize' | 'translate', param?: string) => {
    if (!state.text.trim()) return;

    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    setActiveTab('tools');
    setToolResult(null);

    try {
        let result = "";
        let title = "";

        if (action === 'rewrite' && param) {
            title = isRTL ? `بازنویسی (${param})` : `Rewrite (${param})`;
            result = await rewriteText(state.text, state.language, param);
        } else if (action === 'summarize') {
            title = isRTL ? 'خلاصه متن' : 'Summary';
            result = await summarizeText(state.text, state.language);
        } else if (action === 'translate') {
            const targetLang = state.language === Language.PERSIAN ? Language.ENGLISH : Language.PERSIAN;
            const targetLangName = targetLang === Language.PERSIAN ? 'فارسی' : 'English';
            title = isRTL ? `ترجمه به ${targetLangName}` : `Translate to ${targetLangName}`;
            result = await translateText(state.text, targetLang);
        }

        setToolResult({ title, content: result });
        setState(prev => ({ ...prev, isAnalyzing: false }));
    } catch (error) {
        setState(prev => ({ ...prev, isAnalyzing: false, error: "Operation failed." }));
    }
  };

  const applyCorrection = (correction: Correction) => {
    const newText = state.text.replace(correction.original, correction.suggestion);
    setState(prev => ({
      ...prev,
      text: newText,
      corrections: prev.corrections.filter(c => c !== correction)
    }));
  };

  const appendSuggestion = (text: string) => {
    setState(prev => ({
      ...prev,
      text: prev.text + (prev.text.endsWith(' ') ? '' : ' ') + text
    }));
  };

  const replaceWithToolResult = () => {
      if (toolResult) {
          setState(prev => ({ ...prev, text: toolResult.content }));
          setToolResult(null);
      }
  }

  const toggleLanguage = () => {
    setState(prev => ({
      ...prev,
      language: prev.language === Language.PERSIAN ? Language.ENGLISH : Language.PERSIAN,
      text: '', 
      corrections: [],
      suggestions: [],
      error: null
    }));
    setToolResult(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(state.text);
  };

  const handleClear = () => {
      if (window.confirm(isRTL ? 'آیا مطمئن هستید که می‌خواهید متن را پاک کنید؟' : 'Are you sure you want to clear the text?')) {
        setState(prev => ({
            ...prev,
            text: '',
            corrections: [],
            suggestions: [],
            error: null
        }));
        setToolResult(null);
      }
  };
  
  const isRTL = state.language === Language.PERSIAN;

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${isRTL ? 'font-sans' : 'font-sans'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 p-2 rounded-xl shadow-lg shadow-primary-500/30">
              <WandIcon className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">Nevisa <span className="text-primary-600">AI</span></h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                {isRTL ? 'دستیار هوشمند نوشتن' : 'Smart Writing Assistant'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors text-sm font-medium"
            >
              <LanguageIcon className="w-4 h-4" />
              {state.language === Language.PERSIAN ? 'فارسی' : 'English'}
            </button>
            
            <a href="#" className="hidden md:block px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors">
              {isRTL ? 'دانلود اپلیکیشن' : 'Download App'}
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Editor */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[60vh] lg:h-[75vh] overflow-hidden focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
            
            {/* Toolbar */}
            <div className="border-b border-slate-100 p-3 flex items-center gap-2 overflow-x-auto">
              <button 
                onClick={handleAnalyze}
                disabled={state.isAnalyzing || !state.text}
                className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors disabled:opacity-50 text-sm font-medium whitespace-nowrap"
              >
                {state.isAnalyzing ? (
                    <RefreshIcon className="w-4 h-4 animate-spin" />
                ) : (
                    <CheckIcon className="w-4 h-4" />
                )}
                {isRTL ? 'بررسی گرامر' : 'Check Grammar'}
              </button>

              <button 
                onClick={handleSuggest}
                disabled={state.isSuggesting || !state.text}
                className="flex items-center gap-2 px-4 py-2 bg-accent-50 text-accent-600 rounded-lg hover:bg-accent-100 transition-colors disabled:opacity-50 text-sm font-medium whitespace-nowrap"
              >
                {state.isSuggesting ? (
                    <RefreshIcon className="w-4 h-4 animate-spin" />
                ) : (
                    <SparklesIcon className="w-4 h-4" />
                )}
                {isRTL ? 'پیشنهاد هوشمند' : 'Smart Suggest'}
              </button>

              <div className="flex-1"></div>
              
              <button 
                onClick={handleClear}
                disabled={!state.text}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                title={isRTL ? 'پاک کردن' : 'Clear All'}
              >
                <TrashIcon className="w-5 h-5" />
              </button>

              <button 
                onClick={handleCopy}
                disabled={!state.text}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-30"
                title={isRTL ? 'کپی متن' : 'Copy Text'}
              >
                <CopyIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Text Area */}
            <textarea 
              className="flex-1 p-6 resize-none outline-none text-lg leading-relaxed text-slate-700 placeholder:text-slate-300"
              placeholder={isRTL ? 'شروع به نوشتن کنید...' : 'Start writing here...'}
              value={state.text}
              onChange={handleTextChange}
              dir={isRTL ? 'rtl' : 'ltr'}
              spellCheck={false}
            />
            
            {/* Status Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-4 py-2 text-xs text-slate-400 flex justify-between">
               <span>{state.text.length} {isRTL ? 'کاراکتر' : 'chars'}</span>
               <span>{state.text.split(/\s+/).filter(w => w.length > 0).length} {isRTL ? 'کلمه' : 'words'}</span>
            </div>
          </div>
        </div>

        {/* Right Column: AI Sidebar */}
        <div className="lg:col-span-1 flex flex-col h-[60vh] lg:h-[75vh]">
           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
              
              {/* Sidebar Header & Tabs */}
              <div className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex justify-between items-center p-4 pb-2">
                     <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                        <SparklesIcon className="w-5 h-5 text-accent-500" />
                        {isRTL ? 'دستیار هوشمند' : 'AI Assistant'}
                     </h2>
                  </div>
                  <div className="flex px-2">
                      <button 
                          onClick={() => setActiveTab('corrections')}
                          className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'corrections' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                      >
                          {isRTL ? 'اصلاحات' : 'Fixes'}
                      </button>
                      <button 
                          onClick={() => setActiveTab('suggestions')}
                          className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'suggestions' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                      >
                          {isRTL ? 'پیشنهاد' : 'Suggest'}
                      </button>
                      <button 
                          onClick={() => setActiveTab('tools')}
                          className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'tools' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                      >
                          {isRTL ? 'ابزارها' : 'Tools'}
                      </button>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                
                {state.error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-start gap-2">
                    <AlertTriangleIcon className="w-5 h-5 shrink-0" />
                    <p>{state.error}</p>
                  </div>
                )}
                
                {/* Loader */}
                {(state.isAnalyzing || state.isSuggesting) && (
                    <div className="space-y-3 animate-pulse">
                        <div className="h-20 bg-slate-200 rounded-xl"></div>
                        <div className="h-20 bg-slate-200 rounded-xl"></div>
                    </div>
                )}

                {/* Empty State */}
                {!state.isAnalyzing && !state.isSuggesting && 
                 state.corrections.length === 0 && 
                 state.suggestions.length === 0 && 
                 !toolResult &&
                 activeTab !== 'tools' && (
                    <div className="text-center py-10 text-slate-400 flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <WandIcon className="w-8 h-8 opacity-50" />
                        </div>
                        <p className="text-sm px-4">{isRTL ? 'متن خود را بنویسید و یکی از گزینه‌ها را انتخاب کنید.' : 'Type your text and select an option above.'}</p>
                    </div>
                )}

                {/* Suggestions Tab */}
                {activeTab === 'suggestions' && !state.isSuggesting && state.suggestions.map((s, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => appendSuggestion(s.text)}>
                     <div className="flex justify-between items-center mb-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            s.tone === 'formal' ? 'bg-blue-100 text-blue-700' : 
                            s.tone === 'creative' ? 'bg-purple-100 text-purple-700' : 
                            'bg-green-100 text-green-700'
                        }`}>
                            {s.tone}
                        </span>
                        <span className="opacity-0 group-hover:opacity-100 text-xs text-primary-600 font-medium transition-opacity">
                            {isRTL ? 'افزودن +' : 'Add +'}
                        </span>
                     </div>
                     <p className="text-slate-700 text-sm leading-relaxed">{s.text}</p>
                  </div>
                ))}

                {/* Corrections Tab */}
                {activeTab === 'corrections' && !state.isAnalyzing && state.corrections.map((c, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-red-100 shadow-sm relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-1 h-full bg-red-400"></div>
                     <div className="pl-2 pr-3">
                        <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                            <span className="text-red-500 line-through text-sm decoration-2 decoration-red-200">{c.original}</span>
                            <span className="text-slate-400 text-xs">→</span>
                            <span className="text-green-600 font-bold text-base">{c.suggestion}</span>
                        </div>
                        <p className="text-slate-500 text-xs mb-3">{c.explanation}</p>
                        <button 
                            onClick={() => applyCorrection(c)}
                            className="w-full py-1.5 bg-slate-50 hover:bg-green-50 text-slate-600 hover:text-green-700 text-xs font-medium rounded-lg border border-slate-200 hover:border-green-200 transition-all flex items-center justify-center gap-1"
                        >
                            <CheckIcon className="w-3 h-3" />
                            {isRTL ? 'اصلاح شود' : 'Apply Fix'}
                        </button>
                     </div>
                  </div>
                ))}

                {/* Tools Tab */}
                {activeTab === 'tools' && !state.isAnalyzing && (
                    <div className="space-y-4">
                        {!toolResult && (
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => handleToolAction('rewrite', 'formal')}
                                    disabled={!state.text}
                                    className="p-3 bg-white border border-slate-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all text-left flex flex-col gap-2 disabled:opacity-50"
                                >
                                    <ToolsIcon className="w-5 h-5 text-blue-500" />
                                    <span className="text-sm font-medium text-slate-700">{isRTL ? 'رسمی‌سازی' : 'Formal Rewrite'}</span>
                                </button>
                                <button 
                                    onClick={() => handleToolAction('rewrite', 'casual')}
                                    disabled={!state.text}
                                    className="p-3 bg-white border border-slate-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all text-left flex flex-col gap-2 disabled:opacity-50"
                                >
                                    <ToolsIcon className="w-5 h-5 text-green-500" />
                                    <span className="text-sm font-medium text-slate-700">{isRTL ? 'دوستانه' : 'Casual Rewrite'}</span>
                                </button>
                                <button 
                                    onClick={() => handleToolAction('summarize')}
                                    disabled={!state.text}
                                    className="p-3 bg-white border border-slate-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all text-left flex flex-col gap-2 disabled:opacity-50"
                                >
                                    <FileTextIcon className="w-5 h-5 text-purple-500" />
                                    <span className="text-sm font-medium text-slate-700">{isRTL ? 'خلاصه‌سازی' : 'Summarize'}</span>
                                </button>
                                <button 
                                    onClick={() => handleToolAction('translate')}
                                    disabled={!state.text}
                                    className="p-3 bg-white border border-slate-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all text-left flex flex-col gap-2 disabled:opacity-50"
                                >
                                    <TranslateIcon className="w-5 h-5 text-orange-500" />
                                    <span className="text-sm font-medium text-slate-700">{isRTL ? 'ترجمه' : 'Translate'}</span>
                                </button>
                            </div>
                        )}

                        {toolResult && (
                            <div className="bg-white p-4 rounded-xl border border-primary-100 shadow-sm">
                                <h3 className="text-sm font-bold text-primary-700 mb-2">{toolResult.title}</h3>
                                <p className="text-slate-700 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{toolResult.content}</p>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={replaceWithToolResult}
                                        className="flex-1 py-1.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg hover:bg-primary-100 transition-colors"
                                    >
                                        {isRTL ? 'جایگزینی' : 'Replace'}
                                    </button>
                                    <button 
                                        onClick={() => {
                                            navigator.clipboard.writeText(toolResult.content);
                                            // Optionally add toast feedback
                                        }}
                                        className="px-3 py-1.5 bg-slate-50 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors"
                                    >
                                        {isRTL ? 'کپی' : 'Copy'}
                                    </button>
                                    <button 
                                        onClick={() => setToolResult(null)}
                                        className="px-3 py-1.5 text-slate-400 hover:text-slate-600 text-xs transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

              </div>
           </div>
        </div>
      </main>

      {/* Feature Highlight / Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-right">
                <div>
                    <h3 className="font-bold text-slate-800 mb-2">{isRTL ? 'اصلاح گرامر' : 'Grammar Check'}</h3>
                    <p className="text-sm text-slate-500">{isRTL ? 'تشخیص خطاهای نگارشی و املایی' : 'Detect spelling and grammar errors'}</p>
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 mb-2">{isRTL ? 'پیشنهاد هوشمند' : 'Smart Suggest'}</h3>
                    <p className="text-sm text-slate-500">{isRTL ? 'تکمیل جملات با هوش مصنوعی' : 'Complete sentences with AI'}</p>
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 mb-2">{isRTL ? 'چند زبانه' : 'Multi-Language'}</h3>
                    <p className="text-sm text-slate-500">{isRTL ? 'پشتیبانی از فارسی و انگلیسی' : 'Support for Persian & English'}</p>
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 mb-2">{isRTL ? 'امن و سریع' : 'Fast & Secure'}</h3>
                    <p className="text-sm text-slate-500">{isRTL ? 'پردازش سریع با Google AI' : 'Powered by Google AI'}</p>
                </div>
            </div>
            <div className="mt-8 pt-8 border-t border-slate-100 text-center text-xs text-slate-400">
                © 2024 Nevisa AI. Built for the future of writing.
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;