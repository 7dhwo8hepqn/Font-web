
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Type as TypeIcon, 
  Sparkles, 
  Trash2, 
  Settings2, 
  Palette, 
  Maximize, 
  Layout, 
  Search,
  ChevronDown,
  Info
} from 'lucide-react';
import { POPULAR_FONTS } from './constants';
import { FontOption, AISuggestionResponse } from './types';
import { analyzeTextAndSuggestFonts } from './services/geminiService';
import FancyTextGenerator from './components/FancyTextGenerator';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('TypoAI: The future of fonts is here.');
  const [fontSize, setFontSize] = useState(48);
  const [selectedFont, setSelectedFont] = useState<FontOption>(POPULAR_FONTS[0]);
  const [textColor, setTextColor] = useState('#1e293b');
  const [bgColor, setBgColor] = useState('#f8fafc');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResponse, setAiResponse] = useState<AISuggestionResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'fonts' | 'ai' | 'fancy'>('fonts');

  // Load fonts dynamically
  useEffect(() => {
    const fontFamilies = POPULAR_FONTS.map(f => f.family.replace(/ /g, '+')).join('|');
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${fontFamilies}&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const handleAIAnalysis = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeTextAndSuggestFonts(inputText);
      setAiResponse(result);
      if (result.suggestedColor) setTextColor(result.suggestedColor);
      setActiveTab('ai');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFontClick = (font: FontOption) => {
    setSelectedFont(font);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row transition-colors duration-500" style={{ backgroundColor: bgColor }}>
      
      {/* Sidebar Controls */}
      <aside className="w-full lg:w-96 bg-white border-r border-slate-200 overflow-y-auto p-6 flex flex-col gap-8 shadow-xl z-10 sticky top-0 h-screen">
        <header className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
            <TypeIcon size={24} />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-900 tracking-tight">TypoAI</h1>
            <p className="text-xs text-slate-500 font-medium">Typography Studio</p>
          </div>
        </header>

        <section>
          <label className="block text-sm font-semibold text-slate-700 mb-3">Your Text Content</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none h-32 text-slate-800"
            placeholder="Type something to see it transform..."
          />
          <div className="flex gap-2 mt-2">
            <button 
              onClick={() => setInputText('')}
              className="flex-1 py-2 px-3 flex items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 size={16} /> Clear
            </button>
            <button 
              onClick={handleAIAnalysis}
              disabled={isAnalyzing}
              className="flex-[2] py-2 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-all shadow-md active:scale-95"
            >
              <Sparkles size={16} className={isAnalyzing ? 'animate-spin' : ''} /> 
              {isAnalyzing ? 'Analyzing...' : 'AI Style Suggest'}
            </button>
          </div>
        </section>

        <section>
          <div className="flex border-b border-slate-100 mb-6">
            <button 
              onClick={() => setActiveTab('fonts')}
              className={`flex-1 pb-3 text-sm font-bold transition-all ${activeTab === 'fonts' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
            >
              Library
            </button>
            <button 
              onClick={() => setActiveTab('ai')}
              className={`flex-1 pb-3 text-sm font-bold transition-all ${activeTab === 'ai' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
            >
              AI Recs
            </button>
          </div>

          {activeTab === 'fonts' ? (
            <div className="grid grid-cols-1 gap-2">
              {POPULAR_FONTS.map((font) => (
                <button
                  key={font.name}
                  onClick={() => handleFontClick(font)}
                  className={`p-3 rounded-lg text-left transition-all border ${
                    selectedFont.name === font.name 
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700 shadow-sm' 
                    : 'border-transparent text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-sm font-medium">{font.name}</div>
                  <div className="text-xs text-slate-400">{font.category}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {aiResponse ? (
                <>
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <p className="text-xs font-bold text-amber-600 uppercase mb-1">Detected Mood</p>
                    <p className="text-sm text-amber-800 leading-relaxed italic">"{aiResponse.sentiment}"</p>
                  </div>
                  {aiResponse.suggestions.map((s, idx) => (
                    <div key={idx} className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <h4 className="font-bold text-slate-800">{s.fontName}</h4>
                      <p className="text-xs text-indigo-600 font-medium mb-2">{s.category} • {s.mood}</p>
                      <p className="text-sm text-slate-500">{s.reason}</p>
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center py-12 px-6 text-slate-400 flex flex-col items-center gap-3">
                  <Sparkles size={32} className="opacity-20" />
                  <p className="text-sm font-medium">No analysis yet. Click "AI Style Suggest" above.</p>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="mt-auto pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Size: {fontSize}px</label>
            <input 
              type="range" min="12" max="144" value={fontSize} 
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <div className="flex flex-col gap-1 items-center">
               <label className="text-[10px] font-bold text-slate-400 uppercase">Color</label>
               <input 
                type="color" value={textColor} 
                onChange={(e) => setTextColor(e.target.value)}
                className="w-8 h-8 rounded-full border-none cursor-pointer overflow-hidden p-0"
              />
            </div>
            <div className="flex flex-col gap-1 items-center">
               <label className="text-[10px] font-bold text-slate-400 uppercase">Bg</label>
               <input 
                type="color" value={bgColor} 
                onChange={(e) => setBgColor(e.target.value)}
                className="w-8 h-8 rounded-full border border-slate-200 cursor-pointer overflow-hidden p-0"
              />
            </div>
          </div>
        </section>
      </aside>

      {/* Main Preview Area */}
      <main className="flex-1 p-8 lg:p-16 flex flex-col">
        <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-center items-center text-center">
          <div className="mb-8 flex items-center gap-4 text-slate-400 font-medium">
             <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs flex items-center gap-2">
               <Palette size={12} /> {selectedFont.name}
             </span>
             <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs flex items-center gap-2">
               <Layout size={12} /> {selectedFont.category}
             </span>
          </div>

          <div 
            className="w-full min-h-[40vh] flex items-center justify-center p-8 transition-all duration-300"
            style={{ 
              fontFamily: `'${selectedFont.family}', sans-serif`,
              fontSize: `${fontSize}px`,
              color: textColor,
              lineHeight: 1.2
            }}
          >
            {inputText || 'Type something...'}
          </div>

          {/* Controls Overlay (Mobile Friendly) */}
          <div className="mt-12 flex flex-wrap justify-center gap-4">
             <button className="px-6 py-3 bg-white border border-slate-200 rounded-full text-sm font-semibold text-slate-700 shadow-sm hover:shadow-md transition-all flex items-center gap-2 active:scale-95">
               <Search size={16} /> Inspect Typography
             </button>
             <button className="px-6 py-3 bg-slate-900 text-white rounded-full text-sm font-semibold shadow-lg hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95">
               <Maximize size={16} /> Toggle Fullscreen
             </button>
          </div>
        </div>

        {/* Fancy Text Section at bottom of preview */}
        <div className="max-w-6xl w-full mx-auto pt-20">
          <FancyTextGenerator text={inputText} />
        </div>

        <footer className="mt-20 pt-8 border-t border-slate-200/50 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-xs">
          <div className="flex items-center gap-2">
            <Info size={14} /> Powered by Gemini-3 Flash & Google Fonts
          </div>
          <p>© 2024 TypoAI Studio. Design with purpose.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
