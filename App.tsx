
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Play, 
  RotateCcw, 
  FastForward, 
  Rewind,
  AlertCircle,
  Loader2,
  Terminal,
  Anchor,
  Globe,
  Building2,
  Info
} from 'lucide-react';
import { fetchRecipeHistory } from './services/geminiService';
import { RecipeHistory, AppState } from './types';
import WorldMap from './components/WorldMap';

const SUGGESTIONS = [
  "HUMMUS", "ALGORITHM", "PIZZA", "SUSHI", "CURRY", "TACO", "PASTA", "CROISSANT", "DIM SUM", "TEMPURA", "VANILLA", "GINGER"
];

const FACTS = [
  "TOMATOES WERE CONSIDERED POISONOUS IN EUROPE UNTIL THE 18TH CENTURY.",
  "SUSHI ORIGINALLY STARTED AS A WAY TO PRESERVE FISH IN FERMENTED RICE.",
  "THE FIRST CHOCOLATE BAR WAS MADE IN ENGLAND IN 1847.",
  "ICE CREAM HAS ROOTS IN 2ND CENTURY BC CHINA.",
  "COFFEE WAS DISCOVERED BY A GOAT HERDER IN ETHIOPIA.",
  "KETCHUP WAS SOLD AS MEDICINE IN THE 1830S.",
  "HONEY IS THE ONLY FOOD THAT NEVER SPOILS.",
  "POTATOES WERE THE FIRST VEGETABLE GROWN IN SPACE."
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    searchQuery: '',
    isLoading: false,
    error: null,
    historyData: null
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentFact, setCurrentFact] = useState(0);

  useEffect(() => {
    let interval: number;
    if (state.isLoading) {
      interval = window.setInterval(() => {
        setCurrentFact(prev => (prev + 1) % FACTS.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [state.isLoading]);

  const handleSelectRecipe = async (dish: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, searchQuery: dish }));
    try {
      const data = await fetchRecipeHistory(dish);
      setState(prev => ({ ...prev, historyData: data, isLoading: false }));
      setSidebarOpen(true);
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isLoading: false }));
    }
  };

  return (
    <div className="flex flex-col h-screen select-none uppercase tracking-tighter bg-[#9bc3b6]">
      {/* Top Banner */}
      <div className="h-10 border-b border-black flex items-center justify-center px-4 bg-white/20 backdrop-blur-md z-50">
        <div className="flex items-center gap-3 border border-black px-4 py-1 text-[9px] bg-white font-bold animate-pulse">
          <Info className="w-3 h-3" />
          <span>SYSTEM_STATUS: STABLE // SELECT SUGGESTED LITHOLOGY TO BEGIN TRACING</span>
        </div>
      </div>

      <div className="flex flex-1 relative overflow-hidden">
        
        {/* Left Side: Brand & Header */}
        <div className="absolute top-4 left-6 z-40 space-y-2">
          <div className="flex items-center gap-2 bg-black text-white px-3 py-1.5 shadow-lg">
            <Terminal className="w-5 h-5" />
            <span className="font-bold text-xl leading-none tracking-widest">RECIPEROOTS</span>
          </div>
          <div className="bg-black text-white text-[8px] px-1.5 py-0.5 w-fit opacity-80">
            V_4.2.0 // GLOBAL_CULINARY_ARCHIVE
          </div>
        </div>

        {/* Suggestions Bar */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-0.5 bg-black/10 backdrop-blur-md p-1 border border-black/10 rounded-sm">
          <button className="p-2 hover:bg-black/10"><ChevronLeft className="w-4 h-4" /></button>
          <div className="flex gap-1 overflow-x-hidden max-w-lg md:max-w-xl lg:max-w-2xl">
            {SUGGESTIONS.map(s => (
              <button 
                key={s}
                onClick={() => handleSelectRecipe(s)}
                className={`px-4 py-2 text-[10px] font-bold border border-black/20 transition-all ${state.searchQuery === s ? 'bg-black text-white scale-105' : 'bg-white/40 hover:bg-white hover:border-black'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button className="p-2 hover:bg-black/10"><ChevronRight className="w-4 h-4" /></button>
        </div>

        {/* Central Map Rendering */}
        <div className="flex-1">
          <WorldMap 
            points={state.historyData?.origins || []} 
            activeWord={state.historyData?.dish} 
          />
        </div>

        {/* Control Footer */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex items-center bg-white/80 backdrop-blur-xl border-2 border-black divide-x-2 divide-black overflow-hidden h-12 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
          <button className="px-5 hover:bg-black hover:text-white transition-all"><RotateCcw className="w-4 h-4" /></button>
          <button className="px-5 hover:bg-black hover:text-white transition-all"><Rewind className="w-4 h-4" /></button>
          <button className="px-8 bg-black text-white hover:bg-zinc-800 transition-all flex items-center gap-2 font-bold group">
            <Play className="w-5 h-5 group-active:scale-90" />
            <span className="text-[10px]">EXECUTE</span>
          </button>
          <button className="px-5 hover:bg-black hover:text-white transition-all"><FastForward className="w-4 h-4" /></button>
          <div className="flex h-full">
            {['1X', '2X', '4X'].map(v => (
              <button key={v} className={`px-4 text-[10px] font-bold hover:bg-black hover:text-white transition-all ${v === '1X' ? 'bg-black text-white' : ''}`}>{v}</button>
            ))}
          </div>
        </div>

        {/* Dossier Sidebar (Glassmorphic & Animated) */}
        <div className={`w-full max-w-lg md:w-[450px] bg-white/70 backdrop-blur-2xl border-l-2 border-black flex flex-col transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'} z-50 absolute right-0 top-0 bottom-0 shadow-[-20px_0_50px_rgba(0,0,0,0.1)]`}>
          
          {/* Header */}
          <div className="p-8 border-b border-black flex justify-between items-start bg-white/40">
            <div className="flex-1">
              <div className="text-5xl font-black tracking-tighter mb-2 border-b-4 border-black pb-2 animate-in slide-in-from-right duration-500">
                {state.historyData?.dish || 'LITH_00'}
              </div>
              <div className="text-[10px] font-bold opacity-80 leading-relaxed italic pr-8">
                &gt; DEFINITION: {state.historyData?.definition}
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="border-2 border-black p-1.5 hover:bg-black hover:text-white transition-all hover:rotate-90"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-12 pb-40">
            
            <section className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
              <div className="bg-black text-white text-[10px] font-bold px-3 py-1.5 w-fit tracking-widest">00_CORE_ORIGIN</div>
              <div className="border-2 border-black p-5 bg-white/20 space-y-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                <div className="text-4xl font-bold tracking-tighter">"{state.historyData?.origins[0]?.ancestralName}"</div>
                <div className="text-[11px] font-bold opacity-70 border-b border-black/10 pb-2">
                  REGION: {state.historyData?.origins[0]?.location} // ERA: {state.historyData?.origins[0]?.era}
                </div>
                <div className="text-[11px] font-bold">SEMANTICS: <span className="font-medium">{state.historyData?.origins[0]?.meaning}</span></div>
              </div>
            </section>

            <section className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400">
              <div className="bg-black text-white text-[10px] font-bold px-3 py-1.5 w-fit tracking-widest">01_CHRONICLE_NARRATIVE</div>
              <div className="border-2 border-black p-5 bg-black text-white/90 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)]">
                <p className="text-[12px] font-bold leading-relaxed tracking-tight text-justify">
                  {state.historyData?.narrative}
                </p>
              </div>
            </section>

            <section className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-600">
              <div className="flex justify-between items-center">
                <div className="bg-black text-white text-[10px] font-bold px-3 py-1.5 w-fit tracking-widest">02_EVOLUTION_LOG</div>
                <div className="bg-white px-3 py-1 border border-black text-[9px] font-bold">MULTIVERSE_MAPPING</div>
              </div>
              <div className="space-y-4">
                {state.historyData?.origins.map((o, idx) => (
                  <div key={idx} className="border-2 border-black/20 p-5 bg-white/20 hover:bg-white transition-all hover:border-black group relative overflow-hidden">
                    <div className="flex-1 space-y-2 relative z-10">
                      <div className="text-2xl font-bold opacity-40 group-hover:opacity-100 transition-all flex items-center gap-3">
                         <span className="text-xs border border-black rounded-full w-5 h-5 flex items-center justify-center">{idx + 1}</span>
                         "{o.ancestralName || o.location}"
                      </div>
                      <div className="text-[9px] font-bold opacity-60">PHASE_{idx+1} // {o.location} // {o.era}</div>
                      <p className="text-[11px] leading-relaxed font-medium">{o.description}</p>
                    </div>
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
                       {idx === 0 ? <Anchor size={80} /> : <Building2 size={80} />}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* High-Tech Loading Overlay */}
        {state.isLoading && (
          <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center text-white p-10 text-center">
            <div className="relative mb-12">
               <Loader2 className="w-20 h-20 animate-spin text-white/20" />
               <Globe className="absolute inset-0 m-auto w-8 h-8 animate-pulse" />
            </div>
            
            <div className="space-y-4 max-w-xl">
              <div className="font-black text-3xl tracking-[0.2em] animate-pulse">EXTRACTING_DATA</div>
              <div className="h-0.5 w-full bg-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-white animate-[scanline_1.5s_infinite]"></div>
              </div>
              <div className="text-[11px] font-bold opacity-60 tracking-[0.5em] mb-12">CULINARY_ARCHIVE_SYNC</div>
              
              <div className="border border-white/20 p-8 bg-white/5 animate-in fade-in duration-1000">
                <div className="text-[10px] font-bold text-white/40 mb-2 tracking-widest">DID_YOU_KNOW?</div>
                <p className="text-xl font-bold italic tracking-tight transition-all duration-500">
                  {FACTS[currentFact]}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {state.error && (
          <div className="absolute inset-0 z-[110] bg-red-950/95 flex items-center justify-center p-8">
            <div className="max-w-md bg-white border-4 border-red-600 p-10 shadow-[20px_20px_0_0_rgba(220,38,38,0.3)]">
              <div className="flex items-center gap-6 text-red-600 mb-6">
                <AlertCircle size={48} />
                <h3 className="text-3xl font-black italic tracking-tighter">DATA_CORRUPTION</h3>
              </div>
              <p className="text-[11px] font-bold opacity-80 uppercase leading-relaxed mb-8 border-l-2 border-red-200 pl-4">
                ERROR: {state.error} // FAULT_IN_LITHOLOGY_PARSER
              </p>
              <button 
                onClick={() => setState(prev => ({ ...prev, error: null }))}
                className="w-full py-4 bg-red-600 text-white font-black hover:bg-black transition-all tracking-[0.2em]"
              >
                INITIATE_RECOVERY
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Retro CRT Scanline Overlay */}
      <div className="pointer-events-none absolute inset-0 z-[60] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.02)_50%)] bg-[length:100%_4px] opacity-20"></div>
    </div>
  );
};

export default App;
