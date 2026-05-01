import { useState, useEffect, useRef } from 'react';
import { Search, Volume2, History, X, BookOpen, Clock, ChevronRight, Languages, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getWordInfo } from './services/geminiService';
import { WordInfo, VerbInfo, VerbConjugation } from './types';
import { speak } from './lib/audio';

// --- Components ---

function ConjugationTable({ conjugation }: { conjugation: VerbConjugation }) {
  return (
    <div className="mb-6 last:mb-0">
      <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary"></span>
        {conjugation.tense}
      </h4>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          {conjugation.forms.io && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">io</span> <span className="font-medium text-slate-800">{conjugation.forms.io}</span></div>}
          {conjugation.forms.tu && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">tu</span> <span className="font-medium text-slate-800">{conjugation.forms.tu}</span></div>}
          {conjugation.forms.lui_lei && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">lui/lei</span> <span className="font-medium text-slate-800">{conjugation.forms.lui_lei}</span></div>}
        </div>
        <div className="flex flex-col gap-1">
          {conjugation.forms.noi && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">noi</span> <span className="font-medium text-slate-800">{conjugation.forms.noi}</span></div>}
          {conjugation.forms.voi && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">voi</span> <span className="font-medium text-slate-800">{conjugation.forms.voi}</span></div>}
          {conjugation.forms.loro && <div className="flex justify-between items-center p-2 rounded-lg bg-white/50 border border-slate-100"><span className="text-xs text-slate-400 italic">loro</span> <span className="font-medium text-slate-800">{conjugation.forms.loro}</span></div>}
        </div>
      </div>
    </div>
  );
}

function VerbView({ verb }: { verb: VerbInfo }) {
  const [activeMood, setActiveMood] = useState<keyof VerbInfo['conjugations']>('indicativo');

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
        {Object.keys(verb.conjugations).map((mood) => (
          <button
            key={mood}
            onClick={() => setActiveMood(mood as any)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
              activeMood === mood 
                ? 'bg-brand-primary text-white shadow-lg' 
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            {mood.charAt(0).toUpperCase() + mood.slice(1)}
          </button>
        ))}
      </div>

      <motion.div
        key={activeMood}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {verb.conjugations[activeMood]?.map((conj, idx) => (
          <ConjugationTable key={idx} conjugation={conj} />
        ))}
      </motion.div>
    </div>
  );
}

export default function App() {
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<WordInfo | VerbInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('it-dictionary-history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSearch(query);
    setInput(query);
    
    try {
      const data = await getWordInfo(query);
      setResult(data);
      
      // Update history
      const newHistory = [query, ...history.filter(h => h !== query)].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('it-dictionary-history', JSON.stringify(newHistory));
      
      // Scroll to result on mobile
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError("Errore durante la ricerca. Riprova più tardi.");
    } finally {
      setLoading(false);
    }
  };

  const onClear = () => {
    setInput('');
    setResult(null);
    setSearch('');
    setError(null);
  };

  return (
    <div id="app-container" className="min-h-screen flex flex-col max-w-lg mx-auto shadow-2xl relative bg-[var(--color-bg-main)]">
      {/* Header */}
      <header id="main-header" className="p-6 pt-12">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 mb-2"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center text-white">
            <Languages size={20} />
          </div>
          <h1 id="app-title" className="text-2xl font-bold tracking-tight text-slate-800">Dizionario Italiano</h1>
        </motion.div>
        <p className="text-slate-500 text-sm italic font-serif">Pronuncia, definizioni e coniugazioni impeccabili</p>
      </header>

      {/* Main Search Area */}
      <main id="main-content" className="flex-1 p-6 space-y-6 overflow-y-auto">
        <form 
          id="search-form"
          onSubmit={(e) => { e.preventDefault(); handleSearch(input); }}
          className="relative"
        >
          <input
            id="word-search-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Cerca una parola o un verbo..."
            className="w-full pl-12 pr-12 py-4 rounded-2xl bg-white border border-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-lg font-medium"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          {input && (
            <button 
              id="clear-search-button"
              type="button"
              onClick={onClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
            >
              <X size={18} />
            </button>
          )}
        </form>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 gap-4"
            >
              <div className="w-10 h-10 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
              <p className="text-slate-500 text-sm font-medium">Analisi linguistica in corso...</p>
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm text-center"
            >
              {error}
            </motion.div>
          ) : result ? (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 pb-20"
              ref={scrollRef}
            >
              {/* Word Header */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-brand-primary uppercase tracking-widest bg-brand-primary/10 px-2 py-0.5 rounded">
                      {result.type} {result.gender ? `• ${result.gender}` : ''}
                    </span>
                    <h2 className="text-5xl font-bold mt-2 text-slate-900 leading-tight">
                      {result.accented}
                    </h2>
                  </div>
                  <button 
                    onClick={() => speak(result.word)}
                    className="w-14 h-14 rounded-full bg-brand-primary shadow-lg shadow-brand-primary/20 flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-transform"
                  >
                    <Volume2 size={24} />
                  </button>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 font-mono text-sm tracking-widest bg-slate-100 px-3 py-1 rounded-lg">
                    {result.phonetic}
                  </span>
                </div>
              </div>

              {/* Definition */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <BookOpen size={18} />
                  <span className="text-xs font-bold uppercase tracking-widest">Definizione</span>
                </div>
                <p className="text-slate-700 leading-relaxed text-lg italic serif">
                  "{result.definition}"
                </p>
                
                {result.examples.length > 0 && (
                  <div className="pt-4 border-t border-slate-50">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Esempi d'uso</p>
                    <ul className="space-y-2">
                      {result.examples.map((ex, i) => (
                        <li key={i} className="text-slate-600 text-sm flex gap-2">
                          <span className="text-brand-primary opacity-30">•</span>
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Synonyms / Antonyms */}
              <div className="grid grid-cols-2 gap-4">
                {result.synonyms.length > 0 && (
                  <div className="p-4 rounded-2xl bg-emerald-50/30 border border-emerald-100/50">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2">Sinonimi</p>
                    <p className="text-xs text-emerald-800 font-medium">
                      {result.synonyms.join(', ')}
                    </p>
                  </div>
                )}
                {result.antonyms.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-50/30 border border-amber-100/50">
                    <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-2">Contrari</p>
                    <p className="text-xs text-amber-800 font-medium">
                      {result.antonyms.join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Verb Details */}
              {result.isVerb && (result as VerbInfo).conjugations && (
                <div className="pt-8">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-2xl font-bold text-slate-800">Coniugazione</h3>
                  </div>
                  <div className="flex gap-4 mb-4 text-xs font-medium">
                    <div className="bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600">Infinito: <span className="text-slate-900">{(result as VerbInfo).infinitive}</span></div>
                    <div className="bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600">Gerundio: <span className="text-slate-900">{(result as VerbInfo).gerund}</span></div>
                  </div>
                  <VerbView verb={result as VerbInfo} />
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-10 space-y-10"
            >
              {/* Recent History */}
              {history.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2 text-slate-400">
                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      <span className="text-xs font-bold uppercase tracking-widest">Ricerche Recenti</span>
                    </div>
                    <button 
                      onClick={() => { setHistory([]); localStorage.removeItem('it-dictionary-history'); }}
                      className="text-[10px] uppercase font-bold hover:text-slate-600 transition-colors"
                    >
                      Cancella
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {history.map((h, i) => (
                      <button
                        key={i}
                        onClick={() => handleSearch(h)}
                        className="px-4 py-2 rounded-xl bg-white border border-slate-100 text-sm text-slate-600 font-medium hover:border-brand-primary/30 transition-all flex items-center gap-2"
                      >
                        {h}
                        <ChevronRight size={14} className="text-slate-300" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              <div className="p-8 rounded-[40px] bg-brand-primary text-white space-y-6 relative overflow-hidden shadow-2xl shadow-brand-primary/30">
                <div className="relative z-10 space-y-4">
                  <h3 className="text-3xl font-bold leading-tight">Migliora la tua pronuncia italiana.</h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    Scrivi una parola per vedere dove cade l'accento e ascoltare la pronuncia nativa.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {['Resilienza', 'Pèsca', 'Pésca', 'Chiaro', 'Andiamo'].map(word => (
                      <button 
                        key={word}
                        onClick={() => handleSearch(word)}
                        className="bg-white/10 hover:bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-medium transition-colors"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Decorative blobs */}
                <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-40 h-40 bg-brand-secondary/20 rounded-full blur-3xl"></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-30">
        <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] border border-brand-primary/5 rounded-full"></div>
        <div className="absolute bottom-[5%] right-[-20%] w-[600px] h-[600px] border border-brand-secondary/5 rounded-full"></div>
      </div>
    </div>
  );
}
