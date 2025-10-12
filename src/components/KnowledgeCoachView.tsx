import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  BookOpen,
  Send,
  HelpCircle,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Tag,
  Search,
  Award,
} from 'lucide-react';
import { INGREDIENT_LIBRARY } from '../utils/storage';
import { Ingredient, SkinAnalysis } from '../types';

interface KnowledgeCoachViewProps {
  latestAnalysis: SkinAnalysis;
  initialQuestion?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const KnowledgeCoachView: React.FC<KnowledgeCoachViewProps> = ({
  latestAnalysis,
  initialQuestion,
}) => {
  const [activeTab, setActiveTab] = useState<'coach' | 'ingredients' | 'report'>('coach');

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-0',
      sender: 'ai',
      text: "Hello Sarah ✨ I am your AI Skincare Companion. I can help explain your visible photo observations, breakdown ingredient science, and suggest healthy routine habits. How can I support your skin journey today?",
      timestamp: '08:30 AM',
    },
  ]);
  const [inputText, setInputText] = useState(initialQuestion || '');
  const [isTyping, setIsTyping] = useState(false);

  // Ingredient search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedIngredient, setExpandedIngredient] = useState<string | null>(null);

  const handleSendMessage = (textToSend?: string) => {
    const q = (textToSend || inputText).trim();
    if (!q) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // AI Response generation logic with strict non-diagnostic safety
    setTimeout(() => {
      let reply = '';
      const lower = q.toLowerCase();

      if (lower.includes('explain') || lower.includes('result') || lower.includes('analysis')) {
        reply = `Looking at your latest check (${latestAnalysis.dateLabel}): Your photo shows balanced diffused lighting with sharp focus. We observed mild specular shine across the central T-zone, indicating active hydration. Cheek redness has visually faded compared to your Day 1 baseline check. Keep up your consistent morning sunscreen!`;
      } else if (lower.includes('shine') || lower.includes('oil')) {
        reply = `Visible shine is primarily specular reflection from natural sebum and surface moisture. A mild sheen in the T-zone is normal and healthy. If you prefer a more balanced finish, a gentle hydrating toner with Niacinamide (2-4%) helps maintain an even look without drying out the barrier.`;
      } else if (lower.includes('texture')) {
        reply = `Visible skin texture refers to how light bounces off the natural micro-contours of the epidermal layer. Harsh overhead lighting can artificially exaggerate texture through shadows. In steady daylight, your surface regularity shows consistent hydration.`;
      } else if (lower.includes('lighting') || lower.includes('photo')) {
        reply = `Lighting is the #1 variable that changes how skin looks in photos. Direct flash bleaches skin tone and creates artificial glare, while overhead downlights deepen pore shadows. For accurate comparisons, always photograph facing soft, diffused daylight.`;
      } else if (lower.includes('vitamin c') || lower.includes('layer') || lower.includes('niacinamide')) {
        reply = `Generally, Vitamin C (antioxidant) works wonderfully in the morning before sunscreen to defend against environmental stressors. Niacinamide or gentle hydrating serums can be layered comfortably in the evening. As always, introduce active serums gradually.`;
      } else {
        reply = `That's a thoughtful question on your skin journey! For healthy skincare consistency: prioritize a gentle pH-balanced cleanser, barrier-supporting ceramides or humectants, and broad-spectrum daily SPF 30+. Remember that visual observations in photos reflect lighting and surface hydration, and are not a medical diagnosis.`;
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 900);
  };

  const filteredIngredients = INGREDIENT_LIBRARY.filter((ing) => {
    const matchesCategory = selectedCategory === 'All' || ing.category === selectedCategory;
    const matchesSearch =
      ing.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ing.generalFunction.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
            AI Skincare Coach & Library ✨
          </h2>
          <p className="text-xs text-rose-300 font-medium">Educational guidance, ingredients, & weekly report</p>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex items-center justify-center p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 max-w-sm mx-auto text-xs font-bold">
        <button
          onClick={() => setActiveTab('coach')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'coach'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Ask AI Coach</span>
        </button>
        <button
          onClick={() => setActiveTab('ingredients')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'ingredients'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Ingredients</span>
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'report'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Weekly Report</span>
        </button>
      </div>

      {/* VIEW 1: CONVERSATIONAL AI COACH */}
      {activeTab === 'coach' && (
        <div className="space-y-3">
          {/* Suggested Quick Questions */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px] font-semibold text-slate-300">
            {[
              'Explain my latest analysis observations',
              'Why does my skin look shiny in the T-zone?',
              'What does visible texture mean in photos?',
              'How does lighting change skin photos?',
            ].map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700/80 hover:bg-slate-700 whitespace-nowrap text-rose-200"
              >
                "{q}"
              </button>
            ))}
          </div>

          {/* Chat Messages Log */}
          <div className="p-4 rounded-3xl bg-slate-850/70 border border-slate-700/80 min-h-[340px] max-h-[420px] overflow-y-auto space-y-3 custom-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-rose-600 text-white rounded-br-none shadow-md'
                      : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-bl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-slate-800 border border-slate-700 w-fit text-xs text-rose-300 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Coach is crafting your response...</span>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask anything about skincare, photos, or ingredients..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <button
              onClick={() => handleSendMessage()}
              className="p-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[10px] text-center text-slate-500">
            AI provides cosmetic wellness guidance & education. It cannot diagnose or prescribe medical treatments.
          </p>
        </div>
      )}

      {/* VIEW 2: INGREDIENT EDUCATION LIBRARY */}
      {activeTab === 'ingredients' && (
        <div className="space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ingredients (e.g. Ceramides, Hyaluronic Acid, SPF)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px] font-bold">
            {['All', 'Humectant', 'Emollient', 'Antioxidant', 'Exfoliant', 'Sunscreen'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl border transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white border-rose-500 shadow-md'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Ingredient Cards List */}
          <div className="space-y-2.5">
            {filteredIngredients.map((ing) => {
              const isExpanded = expandedIngredient === ing.id;
              return (
                <div
                  key={ing.id}
                  className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 space-y-2 transition-all shadow-sm"
                >
                  <div
                    onClick={() => setExpandedIngredient(isExpanded ? null : ing.id)}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{ing.name}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                          {ing.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{ing.generalFunction}</p>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>

                  {isExpanded && (
                    <div className="pt-2 border-t border-slate-700/60 space-y-2 text-xs text-slate-300">
                      <div>
                        <strong className="text-white block mb-0.5">Common Visible Benefits:</strong>
                        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                          {ing.commonBenefits.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                        <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                          <span className="text-emerald-400 font-bold block">Best Paired With:</span>
                          <span className="text-slate-300">{ing.bestPairedWith}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                          <span className="text-amber-400 font-bold block">Considerations:</span>
                          <span className="text-slate-300">{ing.cautionWith}</span>
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-400 italic pt-1">
                        Safety: {ing.safetyConsiderations}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: SMART WEEKLY REPORT (SECTION 39) */}
      {activeTab === 'report' && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase tracking-wider">
              Weekly Skin Insights Report
            </span>
            <span className="text-xs text-slate-400">Week 3 Overview</span>
          </div>

          <h3 className="text-base font-bold text-white">Your Week in Skin ✨</h3>

          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
              <span className="text-lg font-black text-white">4 Checks</span>
              <p className="text-[10px] text-slate-400 mt-0.5">Consistent photo captures</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
              <span className="text-lg font-black text-emerald-400">94% Match</span>
              <p className="text-[10px] text-slate-400 mt-0.5">High photo consistency</p>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <h5 className="font-bold text-white mb-0.5">What Changed This Week?</h5>
              <p className="text-[11px] leading-relaxed text-slate-300">
                "Your recent photos appear significantly more consistent in ambient daylight than your initial checks. T-zone shine has normalized towards a steady hydrated balance."
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <h5 className="font-bold text-white mb-0.5">Routine Consistency</h5>
              <p className="text-[11px] leading-relaxed text-slate-300">
                "You maintained 100% adherence to your morning SPF and evening double cleansing steps this week. This habit strongly supports skin barrier longevity."
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
