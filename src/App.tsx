/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  ArrowRight, 
  ChevronRight, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  Shield, 
  ShieldAlert, 
  Lightbulb, 
  Zap, 
  RefreshCcw,
  Loader2,
  Table as TableIcon,
  List as ListIcon,
  Activity
} from 'lucide-react';
import { analyzeDecision, AnalysisResult } from './lib/gemini';

// --- Components ---

function Header() {
  return (
    <header className="border-b border-brand-ink p-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Scale className="w-5 h-5" />
        <h1 className="font-mono text-sm tracking-widest uppercase font-bold">The Tiebreaker</h1>
      </div>
      <div className="text-[10px] font-mono opacity-50 uppercase tracking-widest">
        Arbiter Protocol v1.0
      </div>
    </header>
  );
}

function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <div className="grid md:grid-cols-2 divide-x divide-brand-ink border-y border-brand-ink">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsUp className="w-4 h-4 text-green-700" />
          <h3 className="font-serif italic text-xs uppercase tracking-widest opacity-60">Pros</h3>
        </div>
        <ul className="space-y-4">
          {pros.map((pro, index) => (
            <motion.li 
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-3 text-sm leading-relaxed"
            >
              <span className="font-mono text-[10px] opacity-30 mt-1">[{String(index + 1).padStart(2, '0')}]</span>
              {pro}
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsDown className="w-4 h-4 text-red-700" />
          <h3 className="font-serif italic text-xs uppercase tracking-widest opacity-60">Cons</h3>
        </div>
        <ul className="space-y-4">
          {cons.map((con, index) => (
            <motion.li 
              key={index}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-3 text-sm leading-relaxed"
            >
              <span className="font-mono text-[10px] opacity-30 mt-1">[{String(index + 1).padStart(2, '0')}]</span>
              {con}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SWOT({ swot }: { swot: AnalysisResult['swot'] }) {
  const quadrants = [
    { title: 'Strengths', icon: Shield, items: swot.strengths, color: 'text-blue-700' },
    { title: 'Weaknesses', icon: ShieldAlert, items: swot.weaknesses, color: 'text-orange-700' },
    { title: 'Opportunities', icon: Lightbulb, items: swot.opportunities, color: 'text-purple-700' },
    { title: 'Threats', icon: Zap, items: swot.threats, color: 'text-red-700' },
  ];

  return (
    <div className="border-b border-brand-ink">
      <div className="px-6 py-4 bg-brand-ink text-brand-bg flex items-center justify-between">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em]">SWOT Matrix</h3>
        <Activity className="w-3 h-3 opacity-50" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-x divide-y divide-brand-ink">
        {quadrants.map((q, i) => (
          <div key={q.title} className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <q.icon className={`w-4 h-4 ${q.color}`} />
              <h4 className="font-serif italic text-xs uppercase tracking-widest opacity-60">{q.title}</h4>
            </div>
            <ul className="space-y-2">
              {q.items.map((item, idx) => (
                <li key={idx} className="text-sm flex gap-2">
                  <span className="text-brand-neutral opacity-50">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonTable({ comparison }: { comparison: AnalysisResult['comparison'] }) {
  if (!comparison || !comparison.headers || !comparison.rows || comparison.headers.length === 0) return null;

  return (
    <div className="overflow-x-auto border-b border-brand-ink">
      <div className="px-6 py-4 bg-brand-ink text-brand-bg flex items-center justify-between min-w-max">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em]">Option Comparison</h3>
        <TableIcon className="w-3 h-3 opacity-50" />
      </div>
      <table className="w-full text-left font-mono text-xs border-collapse min-w-[600px]">
        <thead>
          <tr className="border-b border-brand-ink">
            <th className="p-4 font-serif italic font-normal opacity-50 bg-brand-bg/50">Feature</th>
            {comparison.headers.map((header) => (
              <th key={header} className="p-4 font-bold border-l border-brand-ink">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-ink">
          {comparison.rows.map((row, i) => (
            <tr key={i}>
              <td className="p-4 bg-brand-bg/50 font-medium">{row.feature}</td>
              {row.values.map((val, idx) => (
                <td key={idx} className="p-4 border-l border-brand-ink">
                  {val}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [decision, setDecision] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const examples = [
    "Should I offer my software for free with paid features, or charge a flat $20/month premium plan?",
    "Should I buy a new electric car now or wait for better battery tech in 2 years?",
    "Should I learn Python or TypeScript first for a career in web development?"
  ];

  const handleAnalyze = async (e?: React.FormEvent, customDecision?: string) => {
    if (e) e.preventDefault();
    const targetDecision = customDecision || decision;
    if (!targetDecision.trim()) return;

    if (customDecision) setDecision(customDecision);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const data = await analyzeDecision(targetDecision);
      setResult(data);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col max-w-5xl mx-auto border-x border-brand-ink">
      <Header />

      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {!result && !isAnalyzing ? (
            <motion.div 
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 md:p-16 flex flex-col items-center justify-center text-center gap-12"
            >
              <div className="max-w-2xl space-y-6">
                <div className="inline-flex p-3 rounded-full border border-brand-ink/20 bg-brand-ink/5 mb-4">
                  <Scale className="w-8 h-8 opacity-80" />
                </div>
                <h2 className="text-4xl md:text-6xl font-serif font-light leading-tight tracking-tight">
                  Torn between options? Let's fix that.
                </h2>
                <p className="text-xl text-brand-neutral font-light">
                  Describe your decision in detail. The Tiebreaker will analyze the trade-offs, 
                  surface hidden risks, and help you choose the best path forward.
                </p>
              </div>

              <div className="w-full max-w-3xl space-y-4">
                <div className="flex flex-wrap justify-center gap-2">
                  {examples.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnalyze(undefined, ex)}
                      className="text-[10px] font-mono uppercase tracking-widest border border-brand-ink/10 rounded-full px-3 py-1 hover:bg-brand-ink hover:text-brand-bg transition-colors"
                    >
                      Example {i + 1}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAnalyze} className="w-full relative group">
                  <textarea
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                    placeholder="Example: Should I accept the senior eng role at a startup or stay at my stable corporate job?"
                    className="w-full h-40 p-6 pt-12 text-lg bg-transparent border-2 border-brand-ink rounded-lg focus:outline-none focus:ring-0 resize-none font-sans font-medium placeholder:font-light placeholder:opacity-30"
                  />
                  <div className="absolute top-4 left-6 pointer-events-none font-mono text-[10px] uppercase tracking-widest opacity-40">
                    Decision Context Input
                  </div>
                  <button
                    type="submit"
                    disabled={!decision.trim()}
                    className="absolute bottom-6 right-6 flex items-center gap-2 px-6 py-2 bg-brand-ink text-brand-bg rounded hover:opacity-90 disabled:opacity-20 transition-all font-mono text-sm uppercase tracking-widest font-bold"
                  >
                    Analyze <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
                <div className="p-6 border border-brand-ink/10 rounded-lg text-left space-y-2">
                  <ListIcon className="w-4 h-4 mb-2 opacity-50" />
                  <h4 className="font-mono text-[10px] uppercase font-bold tracking-widest">Pros & Cons</h4>
                  <p className="text-xs text-brand-neutral">Traditional weighted analysis for binary or simple choices.</p>
                </div>
                <div className="p-6 border border-brand-ink/10 rounded-lg text-left space-y-2">
                  <Activity className="w-4 h-4 mb-2 opacity-50" />
                  <h4 className="font-mono text-[10px] uppercase font-bold tracking-widest">SWOT Matrix</h4>
                  <p className="text-xs text-brand-neutral">Deep strategic evaluation of internal and external factors.</p>
                </div>
                <div className="p-6 border border-brand-ink/10 rounded-lg text-left space-y-2">
                  <TableIcon className="w-4 h-4 mb-2 opacity-50" />
                  <h4 className="font-mono text-[10px] uppercase font-bold tracking-widest">Comparison</h4>
                  <p className="text-xs text-brand-neutral">Feature-by-feature side-by-side table for multiple candidates.</p>
                </div>
              </div>
            </motion.div>
          ) : isAnalyzing ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative">
                <Loader2 className="w-16 h-16 animate-spin text-brand-ink opacity-20" />
                <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-ink" />
              </div>
              <h3 className="mt-8 font-serif italic text-2xl">Processing decision variables...</h3>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] opacity-40">Arbiter is weighing outcomes</p>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col h-full"
            >
              {/* Summary Header */}
              <div className="p-6 md:p-12 space-y-4">
                <button 
                  onClick={() => setResult(null)}
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest mb-4 hover:underline"
                >
                  <RefreshCcw className="w-3 h-3" /> New Analysis
                </button>
                <div className="border-l-4 border-brand-ink pl-6 py-2">
                  <h2 className="text-xs font-mono uppercase tracking-[0.2em] opacity-40 mb-2">Original Context</h2>
                  <p className="text-xl font-light italic text-brand-neutral">"{decision}"</p>
                </div>
              </div>

              {/* Analysis Sections */}
              <ProsCons pros={result.pros} cons={result.cons} />
              <SWOT swot={result.swot} />
              <ComparisonTable comparison={result.comparison} />

              {/* Final Verdict */}
              <div className="p-8 md:p-16 bg-brand-ink text-brand-bg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Scale className="w-64 h-64 -rotate-12 translate-x-32 translate-y-32" />
                </div>
                
                <div className="max-w-2xl relative z-10 space-y-8">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-brand-bg" />
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.4em]">Final Verdict</h3>
                  </div>
                  
                  <blockquote className="text-3xl md:text-5xl font-serif leading-tight">
                    "{result.verdict}"
                  </blockquote>
                  
                  <div className="space-y-4 pt-8 border-t border-brand-bg/20">
                    <h4 className="font-mono text-[10px] uppercase tracking-widest opacity-60">Synthesis Summary</h4>
                    <p className="text-lg font-light leading-relaxed opacity-90">
                      {result.summary}
                    </p>
                  </div>
                </div>
                
                <div className="mt-16 flex items-center justify-between border-t border-brand-bg/10 pt-8 opacity-30 font-mono text-[10px] uppercase tracking-widest">
                  <span>Authorized by AI Arbiter</span>
                  <span>Timestamp {new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-4 border-t border-brand-ink/10 text-center flex items-center justify-center gap-8 font-mono text-[9px] uppercase tracking-widest opacity-40">
        <div className="flex items-center gap-2"><Scale className="w-3 h-3" /> Binary Weights</div>
        <div className="flex items-center gap-2"><TableIcon className="w-3 h-3" /> Multi-Option Proxy</div>
        <div className="flex items-center gap-2"><Zap className="w-3 h-3" /> Strategic SWOT</div>
      </footer>
    </div>
  );
}
