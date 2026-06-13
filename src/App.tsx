import { useState, useEffect, useRef } from "react";
import { 
  Terminal, Lightbulb, Cpu, Play, Sparkles, Copy, 
  Download, Check, DollarSign, Gamepad2, X, BookOpen, Settings
} from "lucide-react";

import { 
  generateBrainstormAngles, 
  generateDeliverables, 
  getSimulationSteps,
  getAgentLabel,
  getFolderTree
} from "./lib/agentEngine";
import type { 
  Agent, 
  OfficeUpgrade, 
  ActivityLog, 
  ProjectDeliverables, 
  TechStack, 
  TargetAgent 
} from "./lib/types";

import {
  getProvider,
  saveProvider,
  getGeminiKey,
  saveGeminiKey,
  getGroqKey,
  saveGroqKey,
  getOpenRouterKey,
  saveOpenRouterKey,
  getOpenAIKey,
  saveOpenAIKey,
  getMoonshotKey,
  saveMoonshotKey,
  getTavilyKey,
  saveTavilyKey,
  getSelectedModel,
  saveSelectedModel,
  searchWeb,
  aiBrainstorm,
  aiRefineAngle,
  aiCompileDeliverables,
  hasActiveKey
} from "./lib/ai";

import PixelCharacter from "./components/PixelCharacter";
import PixelFurniture from "./components/PixelFurniture";

// Sound Synthesizer Utility (Pure Web Audio API)
function playSynthSound(type: "click" | "complete" | "upgrade" | "bubble" | "error") {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "complete") {
      // RPG Level Up Melody
      const notes = [440, 554, 659, 880, 1109];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.07);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + index * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.07 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + index * 0.07);
        osc.stop(ctx.currentTime + index * 0.07 + 0.3);
      });
    } else if (type === "upgrade") {
      // Arcade laser shoot
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === "bubble") {
      // Typing click chimes
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(900 + Math.random() * 300, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === "error") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    console.error("Audio playback blocked.", e);
  }
}

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"workspace" | "prd" | "blueprint">("workspace");

  // Ingest inputs
  const [inputText, setInputText] = useState("");
  const [techStack, setTechStack] = useState<TechStack | "">("");
  const [customTechStack, setCustomTechStack] = useState("");
  const [targetAgent, setTargetAgent] = useState<TargetAgent>("universal");
  
  // Brainstorm state
  const [brainstormAngles, setBrainstormAngles] = useState<any[]>([]);
  const [selectedAngle, setSelectedAngle] = useState<any | null>(null);
  const [showBrainstormModal, setShowBrainstormModal] = useState(false);
  
  // Output deliverables state
  const [deliverables, setDeliverables] = useState<ProjectDeliverables | null>(null);
  const [activeSpecProductTitle, setActiveSpecProductTitle] = useState<string>("");
  
  // Tycoon states
  const [cash, setCash] = useState<number>(100);
  const [portfolio, setPortfolio] = useState<Array<{ title: string; stack: string; deliverables: ProjectDeliverables }>>([]);

  // AI Settings states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempProvider, setTempProvider] = useState("gemini");
  const [tempGeminiKey, setTempGeminiKey] = useState("");
  const [tempGroqKey, setTempGroqKey] = useState("");
  const [tempOpenRouterKey, setTempOpenRouterKey] = useState("");
  const [tempOpenAIKey, setTempOpenAIKey] = useState("");
  const [tempMoonshotKey, setTempMoonshotKey] = useState("");
  const [tempTavilyKey, setTempTavilyKey] = useState("");
  const [tempModel, setTempModel] = useState("gemini-1.5-flash");
  const [showSaveToast, setShowSaveToast] = useState(false);

  // Refinement states
  const [refinementText, setRefinementText] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  
  // Custom interactive office upgrades
  const [upgrades, setUpgrades] = useState<OfficeUpgrade[]>([
    {
      id: "espresso",
      name: "Espresso Station",
      description: "Puffs visual steam. Speeds up agent task execution by 1.5x.",
      cost: 80,
      purchased: false,
      effect: "1.5x Speed",
      icon: "☕"
    },
    {
      id: "plant",
      name: "Glowing Cyber-Fern",
      description: "Breathes neon oxygen. Increases agent design aesthetics.",
      cost: 50,
      purchased: false,
      effect: "+10% Focus",
      icon: "🌿"
    },
    {
      id: "arcade",
      name: "Arcade Cabinet 1980",
      description: "Plays pixel animation loop. Boosts portfolio income by 25%.",
      cost: 120,
      purchased: false,
      effect: "+25% Profit",
      icon: "🕹️"
    }
  ]);

  // Logs
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const consoleContainerRef = useRef<HTMLDivElement>(null);
  const brainstormResultsRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: ActivityLog["type"] = "system", agentName?: string) => {
    const newLog: ActivityLog = {
      timestamp: new Date().toLocaleTimeString(),
      agentName,
      message,
      type
    };
    setLogs(prev => [...prev, newLog]);
  };

  useEffect(() => {
    if (consoleContainerRef.current) {
      consoleContainerRef.current.scrollTop = consoleContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (brainstormAngles.length > 0 && brainstormResultsRef.current) {
      brainstormResultsRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [brainstormAngles]);

  // Visual isometric agents coordinates & tasks
  const [agents, setAgents] = useState<Agent[]>([
    { id: "brainstormer", name: "Rico", role: "brainstormer", roleLabel: "Idea Discovery", avatarColor: "bg-amber-500", x: 2, y: 2, status: "idle" },
    { id: "architect", name: "Elena", role: "architect", roleLabel: "System Architect", avatarColor: "bg-blue-500", x: 7, y: 2, status: "idle" },
    { id: "designer", name: "Liko", role: "designer", roleLabel: "UI/UX Designer", avatarColor: "bg-pink-500", x: 2, y: 7, status: "idle" },
    { id: "prompt-engineer", name: "Sven", role: "prompt-engineer", roleLabel: "Prompt Architect", avatarColor: "bg-accent", x: 7, y: 7, status: "idle" }
  ]);

  // Simulation states
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [currentSpeech, setCurrentSpeech] = useState<{ agentId: string; text: string } | null>(null);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [newProductFeedback, setNewProductFeedback] = useState("");

  // Upgrades states
  const isEspressoActive = upgrades.find(u => u.id === "espresso")?.purchased;
  const isPlantActive = upgrades.find(u => u.id === "plant")?.purchased;
  const isArcadeActive = upgrades.find(u => u.id === "arcade")?.purchased;

  // Passive income ticker
  useEffect(() => {
    const interval = setInterval(() => {
      if (portfolio.length > 0) {
        let revenuePerTick = portfolio.length * 3; // $3 per second
        if (isArcadeActive) {
          revenuePerTick = Math.round(revenuePerTick * 1.25);
        }
        setCash(prev => prev + revenuePerTick);
      }
    }, 1200);
    return () => clearInterval(interval);
  }, [portfolio, isArcadeActive]);

  useEffect(() => {
    addLog("System initialized. Coder nodes online. Standing by for startup ideas...", "system");
    addLog("Virtual office loaded. Target: Vibe-Coding compilation templates.", "system");
    
    // Load API Keys from LocalStorage
    setTempProvider(getProvider());
    setTempGeminiKey(getGeminiKey());
    setTempGroqKey(getGroqKey());
    setTempOpenRouterKey(getOpenRouterKey());
    setTempOpenAIKey(getOpenAIKey());
    setTempMoonshotKey(getMoonshotKey());
    setTempTavilyKey(getTavilyKey());
    setTempModel(getSelectedModel());
  }, []);

  const handleSaveSettings = () => {
    saveProvider(tempProvider);
    saveGeminiKey(tempGeminiKey);
    saveGroqKey(tempGroqKey);
    saveOpenRouterKey(tempOpenRouterKey);
    saveOpenAIKey(tempOpenAIKey);
    saveMoonshotKey(tempMoonshotKey);
    saveTavilyKey(tempTavilyKey);
    saveSelectedModel(tempModel);
    setIsSettingsOpen(false);
    playSynthSound("complete");
    addLog("AI configuration settings updated and saved.", "system");
    
    setShowSaveToast(true);
    setTimeout(() => {
      setShowSaveToast(false);
    }, 3000);
  };

  // Upgrade shop logic
  const buyUpgrade = (upgradeId: string) => {
    const item = upgrades.find(u => u.id === upgradeId);
    if (!item) return;
    if (cash < item.cost) {
      playSynthSound("error");
      addLog(`Insufficient funding to configure ${item.name}. (Need $${item.cost})`, "system");
      return;
    }

    setCash(prev => prev - item.cost);
    setUpgrades(prev => prev.map(u => u.id === upgradeId ? { ...u, purchased: true } : u));
    playSynthSound("upgrade");
    addLog(`Upgrade compiled: ${item.name} is now active in the office floor.`, "upgrade");
  };

  // Brainstorm suggestions (Real LLM if configured, mock fallback otherwise)
  const handleBrainstorm = async () => {
    if (!inputText.trim()) {
      playSynthSound("error");
      return;
    }
    playSynthSound("click");
    
    // Move Rico to whiteboard
    setAgents(prev => prev.map(a => a.id === "brainstormer" ? { ...a, x: 5, y: 1, status: "thinking" } : a));
    setCurrentSpeech({ agentId: "brainstormer", text: "Analyzing user demands and extracting options..." });

    const activeKey = hasActiveKey();
    if (!activeKey) {
      addLog(`[WARNING] No active LLM key configured. Using local fallback templates. Configure your key in settings for real AI generation!`, "system");
      addLog(`Ingesting vague prompt locally: "${inputText}"...`, "system");
      
      setTimeout(() => {
        const angles = generateBrainstormAngles(inputText);
        setBrainstormAngles(angles);
        setSelectedAngle(null);
        setDeliverables(null);
        setShowBrainstormModal(true);
        
        addLog("Rico compiled 3 unique fallback paths on the whiteboard.", "brainstormer", "Rico");
        setAgents(prev => prev.map(a => a.id === "brainstormer" ? { ...a, status: "idle" } : a));
        setCurrentSpeech(null);
        playSynthSound("complete");
      }, 1500);
      return;
    }

    addLog(`Ingesting prompt: "${inputText}"...`, "system");
    addLog(`Rico is launching AI analysis...`, "brainstormer", "Rico");

    try {
      let webContext = "";
      const tavilyKey = getTavilyKey();
      if (tavilyKey) {
        addLog(`Rico is performing web search via Tavily for: "${inputText.slice(0, 30)}..."`, "brainstormer", "Rico");
        setCurrentSpeech({ agentId: "brainstormer", text: "Searching online data indexes..." });
        webContext = await searchWeb(inputText);
        if (webContext) {
          addLog("Web research context loaded successfully.", "system");
        } else {
          addLog("Web research returned empty content.", "system");
        }
      }

      const activeProviderLabel = getProvider().toUpperCase();
      const activeModelLabel = getSelectedModel();
      setCurrentSpeech({ agentId: "brainstormer", text: `Compiling 3 custom product angles with ${activeProviderLabel} (${activeModelLabel})...` });
      const angles = await aiBrainstorm(inputText, webContext);
      
      setBrainstormAngles(angles);
      setSelectedAngle(null);
      setDeliverables(null);
      setShowBrainstormModal(true);

      addLog("Rico completed AI brainstorm. 3 tailored spec cards written to whiteboard.", "brainstormer", "Rico");
      playSynthSound("complete");
    } catch (err: any) {
      console.error(err);
      playSynthSound("error");
      addLog(`AI Brainstorm failed: ${err.message || err}`, "system");
    } finally {
      setAgents(prev => prev.map(a => a.id === "brainstormer" ? { ...a, status: "idle" } : a));
      setCurrentSpeech(null);
    }
  };

  // Refine Selected Angle Feedback
  const handleRefineQuest = async () => {
    if (!selectedAngle || !refinementText.trim()) return;
    const activeKey = hasActiveKey();
    if (!activeKey) {
      playSynthSound("error");
      addLog("Rico: Refinement requires an active API Key configured in Settings.", "system");
      return;
    }

    playSynthSound("click");
    setIsRefining(true);
    addLog(`Rico is refactoring "${selectedAngle.title}" with feedback: "${refinementText}"...`, "brainstormer", "Rico");
    
    // Move Rico to whiteboard
    setAgents(prev => prev.map(a => a.id === "brainstormer" ? { ...a, x: 5, y: 1, status: "thinking" } : a));
    setCurrentSpeech({ agentId: "brainstormer", text: "Refactoring whiteboard details..." });

    try {
      const refined = await aiRefineAngle(selectedAngle, refinementText);
      const updatedAngle = {
        ...selectedAngle,
        title: refined.title,
        uvp: refined.uvp,
        features: refined.features
      };

      setBrainstormAngles(prev => prev.map(a => a.id === selectedAngle.id ? updatedAngle : a));
      setSelectedAngle(updatedAngle);
      setRefinementText("");
      addLog(`Rico: Whiteboard spec cards updated! Title: "${refined.title}"`, "brainstormer", "Rico");
      playSynthSound("complete");
    } catch (err: any) {
      console.error(err);
      playSynthSound("error");
      addLog(`Refinement failed: ${err.message || err}`, "system");
    } finally {
      setIsRefining(false);
      setAgents(prev => prev.map(a => a.id === "brainstormer" ? { ...a, status: "idle" } : a));
      setCurrentSpeech(null);
    }
  };

  // Start simulation
  const startIncubation = () => {
    if (!selectedAngle) return;
    playSynthSound("click");
    setIsSimulating(true);
    setSimStep(0);
    setDeliverables(null);
    setLogs([]);
    addLog(`Initiating compiler sequence for: "${selectedAngle.title}"...`, "system");
  };

  // Incubation loop controller
  useEffect(() => {
    if (!isSimulating || !selectedAngle || !techStack) return;

    const steps = getSimulationSteps(selectedAngle.title, techStack as TechStack, targetAgent, customTechStack);
    
    if (simStep >= steps.length) {
      const getStackLabel = (stack: TechStack, customText: string) => {
        if (stack === "custom") return customText || "Custom Stack";
        if (stack === "vite-react") return "Vite React";
        if (stack === "nextjs-app") return "Next.js App";
        if (stack === "nextjs-pages") return "Next.js Pages";
        if (stack === "vue-vite") return "Vue Vite";
        if (stack === "vanilla") return "HTML/JS Vanilla";
        return "Custom";
      };

      const compile = async () => {
        try {
          let result: ProjectDeliverables;
          const stackLabel = getStackLabel(techStack as TechStack, customTechStack);
          const agentLabel = getAgentLabel(targetAgent);
          const fileStructure = getFolderTree(techStack as TechStack, customTechStack);

          const activeKey = hasActiveKey();
          if (activeKey) {
            addLog(`Sven & Elena compiling custom PRD and prompt blueprint using ${getProvider().toUpperCase()} AI...`, "system");
            const aiResult = await aiCompileDeliverables(
              selectedAngle.title,
              selectedAngle.uvp,
              selectedAngle.features,
              stackLabel,
              agentLabel,
              fileStructure
            );
            result = {
              prd: aiResult.prd,
              prompt: aiResult.prompt,
              fileStructure: fileStructure
            };
          } else {
            addLog(`${getProvider().toUpperCase()} API Key not configured. Generating local fallback template specs...`, "system");
            result = generateDeliverables(
              selectedAngle.title,
              selectedAngle.uvp,
              selectedAngle.features,
              techStack as TechStack,
              targetAgent,
              customTechStack
            );
          }

          setDeliverables(result);
          setActiveSpecProductTitle(selectedAngle.title);
          setActiveTab("prd");
          
          const payout = 200;
          setCash(prev => prev + payout);
          setPortfolio(prev => [...prev, { title: selectedAngle.title, stack: stackLabel, deliverables: result }]);

          playSynthSound("complete");
          setIsSimulating(false);
          setSuccessModalOpen(true);
          setNewProductFeedback(`INCUBATION COMPLETE: "${selectedAngle.title}" is now online. Spec blueprints written. Payout: +$${payout}!`);
          addLog("Simulation successfully completed. Code blueprints ready.", "system");
        } catch (err: any) {
          console.error(err);
          playSynthSound("error");
          addLog(`Incubation compilation failed: ${err.message || err}`, "system");
          setIsSimulating(false);
        } finally {
          // Return agents to desks
          setAgents(prev => prev.map(a => ({ 
            ...a, 
            x: a.id === "brainstormer" ? 2 : a.id === "architect" ? 7 : a.id === "designer" ? 2 : 7, 
            y: a.id === "brainstormer" ? 2 : a.id === "architect" ? 2 : a.id === "designer" ? 7 : 7, 
            status: "idle" 
          })));
          setCurrentSpeech(null);
        }
      };

      compile();
      return;
    }

    const currentStep = steps[simStep];
    
    // Position target agent
    setAgents(prev => prev.map(a => {
      if (a.id === currentStep.agentId) {
        return { 
          ...a, 
          x: currentStep.x, 
          y: currentStep.y, 
          status: currentStep.status 
        };
      }
      return a;
    }));

    if (currentStep.agentId !== "system") {
      const name = agents.find(a => a.id === currentStep.agentId)?.name || "Agent";
      setCurrentSpeech({ agentId: currentStep.agentId, text: currentStep.message });
      addLog(currentStep.message, currentStep.logType, name);
      playSynthSound("click");
    } else {
      setCurrentSpeech(null);
      addLog(currentStep.message, "system");
      playSynthSound("bubble");
    }

    const delay = isEspressoActive ? 900 : 1500;
    const timer = setTimeout(() => {
      setSimStep(prev => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [isSimulating, simStep, selectedAngle, techStack, targetAgent, isEspressoActive]);

  const handleCopyPrompt = () => {
    if (!deliverables) return;
    navigator.clipboard.writeText(deliverables.prompt);
    setCopiedNotification(true);
    playSynthSound("click");
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  const handleDownloadPackage = () => {
    if (!deliverables) return;
    playSynthSound("upgrade");
    const contents = `## SPECIFICATIONS FOR: ${activeSpecProductTitle.toUpperCase()}\n\n` +
      `### PART 1: PRODUCT REQUIREMENT DOCUMENT\n\n${deliverables.prd}\n\n` +
      `### PART 2: CODER AGENT INSTRUCTIONS\n\n${deliverables.prompt}`;
      
    const blob = new Blob([contents], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeSpecProductTitle.toLowerCase().replace(/[^a-z0-9]/g, "-")}-blueprint.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Click handler to load past project spec cartridge
  const loadCartridge = (item: { title: string; deliverables: ProjectDeliverables }) => {
    playSynthSound("click");
    setDeliverables(item.deliverables);
    setActiveSpecProductTitle(item.title);
    addLog(`Restored specifications for product: "${item.title}"`, "system");
    setActiveTab("prd");
  };

  // Calculate Cortex sync level percentage (starts at 70% base, up to 100% full with upgrades)
  const syncLevel = 70 + (isEspressoActive ? 10 : 0) + (isPlantActive ? 10 : 0) + (isArcadeActive ? 10 : 0);

  return (
    <div className="min-h-screen bg-[#020308] bg-cyber-grid text-foreground flex flex-col font-sans select-none relative scanlines pb-8">
      
      {/* Dynamic Header HUD */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 shadow-[0_4px_30px_rgba(0,0,0,0.4)] z-30 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-950/40 border border-cyan-800/40 rounded-xl shadow-inner text-cyan-400 flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <Cpu className="text-cyan-400 size-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-pixel tracking-wider text-cyan-400 m-0 flex items-center gap-2 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">
              VIBELAUNCH.AI <span className="text-[8px] font-mono text-emerald-400 border border-emerald-500/40 bg-emerald-950/30 px-1.5 py-0.5 rounded-md animate-pulse">ONLINE</span>
            </h1>
            <p className="text-[9px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Autonomous Startup Agent Incubator</p>
          </div>
        </div>

        {/* Sync Progress Bar */}
        <div className="flex flex-col w-full md:w-52 gap-1.5 px-3 py-1.5 bg-slate-900/30 border border-slate-800/60 rounded-xl shadow-inner">
          <div className="flex justify-between items-center font-mono text-[8px] tracking-wider text-slate-400">
            <span>CORTEX SYNC LEVEL</span>
            <span className="text-emerald-400 font-bold">{syncLevel}%</span>
          </div>
          <div className="w-full bg-slate-950/80 border border-slate-800/80 h-2 p-[2px] rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_#10b981]"
              style={{ width: `${syncLevel}%` }}
            />
          </div>
        </div>

        {/* Tycoon status meters */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-800/80 px-4 py-2.5 rounded-xl shadow-inner relative group overflow-hidden">
            <div className="absolute -inset-px bg-gradient-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="p-2 bg-emerald-950/30 border border-emerald-800/30 rounded-lg text-emerald-400">
              <DollarSign className="size-4" />
            </div>
            <div>
              <span className="text-[9px] text-slate-400 font-mono block uppercase tracking-widest leading-none">CORTEX BUDGET</span>
              <span className="text-emerald-400 text-sm font-bold font-mono tracking-tight">${cash}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-800/80 px-4 py-2.5 rounded-xl shadow-inner relative group overflow-hidden">
            <div className="absolute -inset-px bg-gradient-to-r from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="p-2 bg-cyan-950/30 border border-cyan-800/30 rounded-lg text-accent">
              <Sparkles className="size-4" />
            </div>
            <div>
              <span className="text-[9px] text-slate-400 font-mono block uppercase tracking-widest leading-none">STARTUPS BOOTED</span>
              <span className="text-accent text-sm font-bold font-mono tracking-tight">{portfolio.length}</span>
            </div>
          </div>

          <button
            onClick={() => { playSynthSound("click"); setIsSettingsOpen(true); }}
            className="flex items-center gap-3 bg-slate-900/50 hover:bg-slate-900 border border-slate-800/80 px-4 py-2.5 rounded-xl cursor-pointer transition-all duration-200 text-slate-300 hover:text-white hover:border-slate-700/80 hover:shadow-lg active:scale-95"
            title="Configure API Keys"
          >
            <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-400">
              <Settings className="size-4 animate-[spin_8s_linear_infinite]" />
            </div>
            <div className="text-left">
              <span className="text-[9px] text-slate-400 font-mono block uppercase tracking-widest leading-none">AI KEYS</span>
              <span className="text-slate-200 text-xs font-bold font-mono tracking-wide">SETTINGS</span>
            </div>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-[1400px] w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Visual 2.5D Pixel office layout (6 columns) */}
        <section className="lg:col-span-6 flex flex-col gap-6">
          <div className="glass-panel border border-slate-800/80 bg-slate-950/40 rounded-2xl overflow-hidden flex flex-col shadow-2xl relative">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
            
            {/* Window title bar */}
            <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-950/80 flex justify-between items-center">
              <span className="text-[10px] font-mono text-cyan-400 flex items-center gap-2 uppercase tracking-widest font-bold">
                <div className="p-1 bg-cyan-950/40 border border-cyan-800/40 rounded-md">
                  <Gamepad2 className="size-3 text-cyan-400 animate-pulse" />
                </div>
                office_map_3d.sys
              </span>
              <div className="flex gap-1.5 items-center">
                <span className="size-2 rounded-full bg-red-500/80" />
                <span className="size-2 rounded-full bg-yellow-500/80" />
                <span className="size-2 rounded-full bg-green-500/80" />
              </div>
            </div>

            {/* The 3D Isometric grid canvas viewport */}
            <div className="iso-viewport relative w-full h-[460px] flex items-center justify-center p-6">
              
              {/* Floor grid */}
              <div className="iso-floor w-[380px] h-[380px] grid grid-cols-10 grid-rows-10 relative bg-[#020308]/90 border-4 border-[#131e3d] rounded">
                
                {Array.from({ length: 100 }).map((_, index) => (
                  <div key={index} className="iso-cell w-full h-full" />
                ))}

                {/* --- Static Office Furniture Nodes --- */}

                {/* Whiteboard (back corner) */}
                <div className="absolute" style={{ left: "40%", top: "0%" }}>
                  <PixelFurniture type="whiteboard" />
                </div>

                {/* Rico (Brainstormer) Desk */}
                <div className="absolute" style={{ left: "20%", top: "20%" }}>
                  <PixelFurniture type="desk-brainstormer" />
                </div>

                {/* Elena (Architect) Desk */}
                <div className="absolute" style={{ left: "70%", top: "20%" }}>
                  <PixelFurniture type="desk-architect" />
                </div>

                {/* Liko (Designer) Desk */}
                <div className="absolute" style={{ left: "20%", top: "70%" }}>
                  <PixelFurniture type="desk-designer" />
                </div>

                {/* Sven (Prompt Engineer) Desk */}
                <div className="absolute" style={{ left: "70%", top: "70%" }}>
                  <PixelFurniture type="desk-prompt-engineer" />
                </div>

                {/* Upgrade: Espresso Machine */}
                {isEspressoActive && (
                  <div className="absolute" style={{ left: "90%", top: "50%" }}>
                    <PixelFurniture type="coffee" />
                  </div>
                )}

                {/* Upgrade: Cyber-Fern */}
                {isPlantActive && (
                  <div className="absolute" style={{ left: "90%", top: "0%" }}>
                    <PixelFurniture type="plant" />
                  </div>
                )}

                {/* Upgrade: Arcade Cabinet */}
                {isArcadeActive && (
                  <div className="absolute" style={{ left: "0%", top: "0%" }}>
                    <PixelFurniture type="arcade" />
                  </div>
                )}

                {/* --- Animated Data Packet Stream Overlays (Concept Flow) --- */}
                {isSimulating && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                    <defs>
                      <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#00ff66" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.8" />
                      </linearGradient>
                    </defs>
                    
                    {/* Rico -> Whiteboard path */}
                    {simStep >= 1 && (
                      <g>
                        <line x1="25%" y1="25%" x2="50%" y2="5%" stroke="url(#flowGrad)" strokeWidth="2.5" strokeDasharray="6 6" className="animate-dash" />
                        <circle cx="50%" cy="5%" r="4" fill="#00ff66" className="animate-ping" />
                      </g>
                    )}

                    {/* Whiteboard -> Elena & Liko path */}
                    {simStep >= 5 && (
                      <g>
                        <line x1="50%" y1="5%" x2="75%" y2="25%" stroke="url(#flowGrad)" strokeWidth="2.5" strokeDasharray="6 6" className="animate-dash" />
                        <line x1="50%" y1="5%" x2="25%" y2="75%" stroke="url(#flowGrad)" strokeWidth="2.5" strokeDasharray="6 6" className="animate-dash" />
                      </g>
                    )}

                    {/* Elena & Liko -> Sven path */}
                    {simStep >= 8 && (
                      <g>
                        <line x1="75%" y1="25%" x2="75%" y2="75%" stroke="url(#flowGrad)" strokeWidth="2.5" strokeDasharray="6 6" className="animate-dash" />
                        <line x1="25%" y1="75%" x2="75%" y2="75%" stroke="url(#flowGrad)" strokeWidth="2.5" strokeDasharray="6 6" className="animate-dash" />
                      </g>
                    )}
                  </svg>
                )}

                {/* --- Dynamic Upright Character Sprites --- */}
                {agents.map((agent) => {
                  const isTalking = currentSpeech?.agentId === agent.id;
                  return (
                    <div
                      key={agent.id}
                      className="absolute w-12 h-16 flex flex-col items-center justify-end z-20"
                      style={{
                        left: `${agent.x * 10}%`,
                        top: `${agent.y * 10}%`,
                        transform: "rotateZ(45deg) rotateX(-60deg)",
                        transformOrigin: "bottom center",
                        transition: isEspressoActive 
                          ? "left 0.7s cubic-bezier(0.25, 1, 0.5, 1), top 0.7s cubic-bezier(0.25, 1, 0.5, 1)" 
                          : "left 1.1s cubic-bezier(0.25, 1, 0.5, 1), top 1.1s cubic-bezier(0.25, 1, 0.5, 1)"
                      }}
                    >
                      {/* Dialogue Speech Bubble */}
                      {isTalking && (
                        <div className="absolute bottom-16 bg-slate-950 border border-cyan-500/40 text-[9.5px] font-mono text-cyan-400 p-2.5 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] min-w-[130px] max-w-[180px] text-center z-50 animate-fade-in select-text font-bold">
                          {currentSpeech.text}
                          <div className="w-2 h-2 bg-slate-950 border-r border-b border-cyan-500/40 absolute left-1/2 -bottom-1 -translate-x-1/2 rotate-45" />
                        </div>
                      )}

                      {/* 8-Bit Pixel Character */}
                      <PixelCharacter agent={agent} />

                      {/* Name tag */}
                      <span className="text-[8px] font-mono font-bold bg-[#020308] border border-slate-800/80 px-1.5 py-0.5 rounded text-slate-355 mt-1 uppercase">
                        {agent.name}
                      </span>
                    </div>
                  );
                })}

              </div>
            </div>
          </div>

          {/* Upgrades Store Cards (3 columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {upgrades.map((u) => (
              <div 
                key={u.id} 
                className={`glass-panel border rounded-xl p-4 flex flex-col justify-between shadow-lg relative transition-all duration-300 overflow-hidden group ${
                  u.purchased 
                    ? "border-emerald-800/30 bg-emerald-950/5 text-slate-400" 
                    : "border-slate-800/80 bg-[#080d21]/40 hover:bg-[#080d21]/80 hover:border-cyan-500/30 hover:-translate-y-1 hover:shadow-cyan-950/10"
                }`}
              >
                {u.purchased && (
                  <span className="absolute top-2 right-2 text-[8px] font-mono text-emerald-400 font-bold border border-emerald-500/30 bg-emerald-950/30 px-1.5 py-0.5 rounded-md animate-pulse">
                    ACTIVE
                  </span>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">{u.icon}</span>
                    <h4 className="font-mono text-xs font-bold text-slate-200 leading-none group-hover:text-white transition-colors">{u.name}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2.5 leading-relaxed">{u.description}</p>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/40">
                  <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/30 px-2 py-0.5 rounded-lg border border-cyan-800/30">
                    {u.effect}
                  </span>
                  {!u.purchased ? (
                    <button
                      onClick={() => buyUpgrade(u.id)}
                      disabled={cash < u.cost}
                      className={`h-7 px-3 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all duration-200 active:scale-95 ${
                        cash >= u.cost 
                          ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-[#020308] hover:from-emerald-400 hover:to-emerald-550 shadow-md cursor-pointer" 
                          : "bg-slate-900 text-slate-500 border border-slate-850 cursor-not-allowed opacity-50"
                      }`}
                    >
                      BUY (${u.cost})
                    </button>
                  ) : (
                    <span className="text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="size-3" /> INSTALLED
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right column: Configuration Panels and Outputs (6 columns) */}
        <section className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Workspace Panel */}
          <div className="glass-panel border border-slate-800/80 bg-slate-950/40 rounded-2xl p-6 flex flex-col gap-5 shadow-2xl relative">
            <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-emerald-500 to-cyan-500" />
            
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
              <h3 className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
                <div className="p-1.5 bg-emerald-950/40 border border-emerald-800/40 rounded-lg text-emerald-400">
                  <Terminal className="size-4 animate-pulse" />
                </div>
                startup_wizard.exe
              </h3>
              {isSimulating && (
                <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 px-2 py-0.5 rounded animate-pulse">
                  COMPILING_MODEL_OUTPUTS
                </span>
              )}
            </div>

            {/* Vague idea / Problem input */}
            <div className="flex flex-col gap-2">
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Describe your product or problem:</label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isSimulating}
                placeholder="Describe your startup concept, target features, or a problem to solve (e.g. 'A sustainable green energy tracker for local governments')..."
                className="w-full min-h-[100px] bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all duration-200 leading-relaxed shadow-inner select-text"
              />
            </div>

            {/* Select options */}
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Target Coder Agent:</label>
                  <select
                    value={targetAgent}
                    onChange={(e) => setTargetAgent(e.target.value as TargetAgent)}
                    disabled={isSimulating}
                    className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 text-xs font-mono text-slate-250 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 cursor-pointer transition-all duration-205"
                  >
                    <option value="cli-agent">CLI Agent (Claude Code, Antigravity, Aider, etc.)</option>
                    <option value="sandbox-agent">Browser Sandbox (Bolt.new, Lovable, v0, etc.)</option>
                    <option value="ide-chat">IDE Chat Assistant (Cursor, Copilot, VSCode, etc.)</option>
                    <option value="universal">Universal Coder (Works in any setup)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Target Stack Template:</label>
                  <select
                    value={techStack}
                    onChange={(e) => {
                      setTechStack(e.target.value as TechStack | "");
                      if (e.target.value !== "custom") setCustomTechStack("");
                    }}
                    disabled={isSimulating}
                    className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5 text-xs font-mono text-slate-250 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 cursor-pointer transition-all duration-205"
                  >
                    <option value="" disabled>-- Select Tech Stack --</option>
                    <option value="vite-react">Vite + React + TS</option>
                    <option value="nextjs-app">Next.js (App Router)</option>
                    <option value="nextjs-pages">Next.js (Pages Router)</option>
                    <option value="vue-vite">Vite + Vue + TS</option>
                    <option value="vanilla">HTML + Plain JS + CSS</option>
                    <option value="custom">Custom Tech Stack</option>
                  </select>
                </div>
              </div>

              {/* Suggested Stacks / Recommendations (Clickable Tags) */}
              <div className="flex flex-col gap-2 mt-1">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Suggested Stacks (Click to Select):</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "vite-react", label: "Vite + React" },
                    { id: "nextjs-app", label: "Next.js App" },
                    { id: "nextjs-pages", label: "Next.js Pages" },
                    { id: "vue-vite", label: "Vite + Vue" },
                    { id: "vanilla", label: "HTML/JS Vanilla" },
                    { id: "custom", label: "Custom Stack..." }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isSimulating}
                      onClick={() => {
                        playSynthSound("click");
                        setTechStack(s.id as TechStack);
                        if (s.id !== "custom") setCustomTechStack("");
                      }}
                      className={`text-[9.5px] font-mono px-2.5 py-1 rounded-lg border transition-all duration-200 cursor-pointer ${
                        techStack === s.id
                          ? "bg-emerald-950/30 border-emerald-500 text-emerald-400 font-bold shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                          : "bg-slate-900/30 border-slate-800/80 text-slate-400 hover:border-slate-650 hover:text-slate-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Tech Stack Entry Form */}
              {techStack === "custom" && (
                <div className="flex flex-col gap-2 p-4 bg-slate-950/60 border border-dashed border-slate-800 rounded-xl animate-fade-in mt-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Input Custom Stack details:</label>
                  <input
                    type="text"
                    value={customTechStack}
                    onChange={(e) => setCustomTechStack(e.target.value)}
                    disabled={isSimulating}
                    placeholder="E.g. SvelteKit + Tailwind, Django + React + Postgres..."
                    className="w-full bg-[#040716] border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              )}
            </div>

            {/* Interactive Workflow Guidance */}
            {brainstormAngles.length > 0 && !selectedAngle && (
              <div className="text-[10px] font-mono text-cyan-400 bg-cyan-950/20 border border-cyan-800/40 p-3 rounded-xl animate-pulse mt-2 flex items-center gap-2">
                <Sparkles className="size-4 text-cyan-400" />
                <span>Next Step: Select one of the 3 brainstorm cards below!</span>
              </div>
            )}
            {selectedAngle && !techStack && (
              <div className="text-[10px] font-mono text-amber-400 bg-amber-950/20 border border-amber-800/40 p-3 rounded-xl animate-pulse mt-2 flex items-center gap-2">
                <Sparkles className="size-4 text-amber-400 animate-spin" />
                <span>Next Step: Select your target Tech Stack template above!</span>
              </div>
            )}
            {selectedAngle && techStack === "custom" && !customTechStack.trim() && (
              <div className="text-[10px] font-mono text-amber-400 bg-amber-950/20 border border-amber-800/40 p-3 rounded-xl animate-pulse mt-2 flex items-center gap-2">
                <Sparkles className="size-4 text-amber-400" />
                <span>Next Step: Specify your custom tech stack details in the form!</span>
              </div>
            )}
            {selectedAngle && techStack && (techStack !== "custom" || customTechStack.trim()) && (
              <div className="text-[10px] font-mono text-emerald-400 bg-emerald-950/20 border border-emerald-800/40 p-3 rounded-xl animate-pulse mt-2 flex items-center gap-2">
                <Play className="size-3.5 text-emerald-400 fill-current" />
                <span>Ready: Click "Start Incubation" to run the agent compiler!</span>
              </div>
            )}

            {/* Launchers */}
            <div className="flex gap-4 mt-3">
              <button
                onClick={handleBrainstorm}
                disabled={isSimulating || !inputText.trim()}
                className="flex-grow sm:flex-grow-0 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#020308] font-mono text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-lg active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Lightbulb className="size-4" /> Brainstorm Quests
              </button>
              <button
                onClick={startIncubation}
                disabled={isSimulating || !selectedAngle || !techStack || (techStack === "custom" && !customTechStack.trim())}
                className="flex-grow bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-background font-mono text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.15)] active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Play className="size-4 fill-current" /> Start Incubation
              </button>
            </div>

            {/* Whiteboard / Quest Selector card */}
            {brainstormAngles.length > 0 && (
              <div ref={brainstormResultsRef}>
                {!selectedAngle ? (
                  <div className="border border-amber-500/40 bg-amber-950/20 p-5 mt-3 rounded-2xl flex flex-col items-center text-center gap-3 animate-pulse">
                    <Lightbulb className="size-8 text-amber-400 animate-bounce" />
                    <span className="font-mono text-xs font-bold text-amber-300">Rico Compiled 3 Brainstorm Quests!</span>
                    <p className="text-[10px] text-slate-400 leading-normal">Select one of the tailored app ideas to begin incubating.</p>
                    <button
                      type="button"
                      onClick={() => { playSynthSound("click"); setShowBrainstormModal(true); }}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-[#020308] font-mono text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="size-4 animate-pulse" /> Open Brainstorm Whiteboard
                    </button>
                  </div>
                ) : (
                  <div className="border border-amber-500/30 bg-amber-500/[0.02] p-5 mt-3 rounded-2xl flex flex-col gap-3 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 left-0 w-[4px] h-full bg-amber-500" />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="size-3" /> Selected Startup Quest
                      </span>
                      <button
                        type="button"
                        onClick={() => { playSynthSound("click"); setShowBrainstormModal(true); }}
                        className="text-[9.5px] font-mono text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer border border-cyan-800/40 bg-cyan-950/20 px-2 py-0.5 rounded"
                      >
                        Change Quest
                      </button>
                    </div>
                    
                    <div>
                      <h4 className="font-mono text-xs font-bold text-white leading-tight uppercase tracking-wider">{selectedAngle.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">{selectedAngle.uvp}</p>
                    </div>

                    <div className="flex flex-col gap-1.5 mt-2 pt-2.5 border-t border-slate-800/60">
                      {selectedAngle.features.slice(0, 3).map((feat: string, idx: number) => (
                        <span key={idx} className="text-[9.5px] font-mono text-slate-400 flex items-start gap-2">
                          <div className="size-1 bg-amber-500 rounded-full mt-1.5 flex-shrink-0" />
                          <span className="flex-1 leading-tight">{feat}</span>
                        </span>
                      ))}
                    </div>

                    {/* Rico Quest Refinement Panel */}
                    <div className="border border-dashed border-slate-800 bg-slate-950/40 p-4 rounded-xl mt-3 flex flex-col gap-3 font-mono">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                          <Cpu className="size-3" /> Rico's Refactor Whiteboard
                        </span>
                        {isRefining && (
                          <span className="text-[8px] text-amber-500 animate-pulse font-bold tracking-widest">
                            REFACTORING SPECS...
                          </span>
                        )}
                      </div>
                      <p className="text-[9.5px] text-slate-400 leading-relaxed">
                        Suggest tweaks, feature shifts, or custom integrations:
                      </p>
                      
                      <div className="flex gap-2 relative bg-slate-950 border border-slate-800 rounded-xl p-1 items-center">
                        <input
                          type="text"
                          value={refinementText}
                          onChange={(e) => setRefinementText(e.target.value)}
                          disabled={isRefining || isSimulating}
                          placeholder={hasActiveKey() ? "Suggest refinements..." : "🔑 Configure API key to unlock refinement"}
                          className="flex-grow bg-transparent border-none px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-0 placeholder-slate-650 select-text"
                        />
                        <button
                          type="button"
                          onClick={handleRefineQuest}
                          disabled={isRefining || isSimulating || !refinementText.trim() || !hasActiveKey()}
                          className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-[#020308] text-[9.5px] font-mono font-bold px-4 py-2 rounded-lg flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-md"
                        >
                          Refine
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* System Terminal Console */}
          <div className="border border-slate-800/80 bg-slate-950/80 rounded-2xl p-4 shadow-2xl flex flex-col h-[200px] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-slate-800" />
            <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2 select-none">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-red-500/50" />
                <div className="size-2 rounded-full bg-yellow-500/50" />
                <div className="size-2 rounded-full bg-green-500/50" />
                <span className="text-[9.5px] font-mono text-slate-500 uppercase tracking-widest pl-1">
                  console_logs.log
                </span>
              </div>
              <span className="text-[8px] font-mono text-slate-650 tracking-wider">
                session: online
              </span>
            </div>
            
            <div ref={consoleContainerRef} className="flex-grow overflow-y-auto font-mono text-[10px] p-2 flex flex-col gap-1.5 select-text scrollbar-thin">
              {logs.length === 0 ? (
                <div className="text-slate-600 text-center pt-10 select-none">
                  Terminal ready. Select a quest and start incubation.
                </div>
              ) : (
                logs.map((log, index) => {
                  const colors = {
                    system: "text-slate-400",
                    brainstormer: "text-amber-400",
                    architect: "text-blue-400",
                    designer: "text-pink-400",
                    "prompt-engineer": "text-cyan-400",
                    upgrade: "text-emerald-400 glow-primary"
                  };
                  return (
                    <div key={index} className="flex gap-2.5 items-start py-0.5 hover:bg-slate-900/30 rounded px-1 transition-colors">
                      <span className="text-slate-600">[{log.timestamp}]</span>
                      <span className={`${colors[log.type]} leading-normal`}>
                        {log.agentName ? `${log.agentName.toUpperCase()}: ` : ""}
                        {log.message}
                      </span>
                    </div>
                  );
                })
              )}
              {/* Blinking Cursor at the end of the logs */}
              {logs.length > 0 && (
                <div className="flex gap-2 items-center px-1">
                  <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
                  <span className="text-cyan-400 flex items-center select-none font-bold">
                    CORTEX-CMD: Ready <span className="terminal-cursor" />
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Floppy Cartridges & Spec Output Workspace */}
          <div className="flex flex-col gap-4">
            <div className="flex bg-slate-950 p-1.5 gap-2 rounded-2xl border border-slate-800/80 shadow-inner relative">
              <button
                onClick={() => { playSynthSound("click"); setActiveTab("workspace"); }}
                className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === "workspace" 
                    ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.1)]" 
                    : "border-transparent text-slate-500 hover:text-slate-200"
                }`}
              >
                <Gamepad2 className="size-3.5" /> Cartridges ({portfolio.length})
              </button>
              <button
                onClick={() => { playSynthSound("click"); setActiveTab("prd"); }}
                disabled={!deliverables}
                className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer border ${
                  !deliverables ? "opacity-35 cursor-not-allowed border-transparent" : "border-transparent"
                } ${
                  activeTab === "prd" 
                    ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.1)]" 
                    : "text-slate-500 hover:text-slate-200"
                }`}
              >
                <BookOpen className="size-3.5" /> Product PRD
              </button>
              <button
                onClick={() => { playSynthSound("click"); setActiveTab("blueprint"); }}
                disabled={!deliverables}
                className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer border ${
                  !deliverables ? "opacity-35 cursor-not-allowed border-transparent" : "border-transparent"
                } ${
                  activeTab === "blueprint" 
                    ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.1)]" 
                    : "text-slate-500 hover:text-slate-200"
                }`}
              >
                <Cpu className="size-3.5" /> Coder Prompt
              </button>
            </div>

            {/* Tab 1: Game Cartridges List */}
            {activeTab === "workspace" && (
              <div className="glass-panel p-6 flex flex-col gap-4 min-h-[320px] rounded-2xl border border-slate-800/60 bg-slate-950/40 relative">
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
                <div>
                  <h3 className="text-xs font-mono text-slate-350 uppercase tracking-widest font-bold">Cortex Startup Cartridges</h3>
                  <p className="text-[10px] text-slate-550 mt-1">Plug in built cartridges below to extract compile outputs</p>
                </div>
                {portfolio.length === 0 ? (
                  <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-slate-500 font-mono text-xs border border-dashed border-slate-800/60 rounded-2xl h-52 bg-slate-950/30">
                    <Gamepad2 className="size-8 text-slate-700 mb-3 animate-pulse" />
                    No startup cartridges built yet. Incubate concepts to boot passive budgeting modules.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-fade-in">
                    {portfolio.map((prod, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => loadCartridge(prod)}
                        className="bg-slate-900/30 border border-slate-800/80 hover:border-cyan-500/40 rounded-xl p-4 flex flex-col justify-between shadow-lg relative cursor-pointer group transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_20px_rgba(6,182,212,0.08)]"
                      >
                        {/* Game Cartridge Label Strip */}
                        <div className="h-2 w-full rounded-t-md mb-3 bg-gradient-to-r from-cyan-500 to-emerald-400 group-hover:from-emerald-400 group-hover:to-cyan-400 transition-all duration-300" />
                        
                        <div className="flex-grow min-w-0">
                          <span className="font-mono text-[10.5px] font-bold text-slate-200 block uppercase tracking-wide truncate group-hover:text-cyan-400 transition-colors">{prod.title}</span>
                          <span className="text-[8.5px] font-mono text-slate-500 mt-1.5 block">STACK: {prod.stack}</span>
                        </div>

                        {/* Cartridge Copper Connector Pins at the bottom */}
                        <div className="flex justify-between items-center mt-4 pt-2.5 border-t border-slate-800/60">
                          <div className="flex gap-1">
                            <span className="w-1.5 h-3 bg-amber-500/30 rounded-t-sm group-hover:bg-amber-500/60 transition-colors" />
                            <span className="w-1.5 h-3 bg-amber-500/30 rounded-t-sm group-hover:bg-amber-500/60 transition-colors" />
                            <span className="w-1.5 h-3 bg-amber-500/30 rounded-t-sm group-hover:bg-amber-500/60 transition-colors" />
                            <span className="w-1.5 h-3 bg-amber-500/30 rounded-t-sm group-hover:bg-amber-500/60 transition-colors" />
                          </div>
                          <span className="text-[9px] font-mono text-emerald-400 font-bold glow-primary">+${isArcadeActive ? 4 : 3}/s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: PRD Spec Viewer */}
            {activeTab === "prd" && deliverables && (
              <div className="glass-panel p-6 flex flex-col gap-4 min-h-[320px] rounded-2xl border border-slate-800/60 bg-slate-950/40 relative animate-fade-in">
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
                <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-cyan-400">
                      <BookOpen className="size-4 animate-pulse" />
                    </div>
                    <h4 className="text-xs font-mono text-slate-200 font-bold uppercase tracking-wider truncate max-w-[200px] sm:max-w-xs">
                      Cartridge PRD: {activeSpecProductTitle}
                    </h4>
                  </div>
                  <button
                    onClick={handleDownloadPackage}
                    className="h-8 px-3.5 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-97"
                  >
                    <Download className="size-3.5" /> Download Markdown
                  </button>
                </div>
                <div className="flex-grow overflow-y-auto max-h-[350px] font-sans text-xs text-slate-300 leading-relaxed p-4 bg-slate-950/80 border border-slate-800/60 rounded-xl select-text whitespace-pre-wrap">
                  {deliverables.prd}
                </div>
              </div>
            )}

            {/* Tab 3: Coder Prompt Spec Viewer */}
            {activeTab === "blueprint" && deliverables && (
              <div className="glass-panel p-6 flex flex-col gap-4 min-h-[320px] rounded-2xl border border-slate-800/60 bg-slate-950/40 relative animate-fade-in">
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
                <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400">
                      <Cpu className="size-4 animate-pulse" />
                    </div>
                    <h4 className="text-xs font-mono text-slate-200 font-bold uppercase tracking-wider">
                      Executable Prompt Blueprint
                    </h4>
                  </div>
                  <button
                    onClick={handleCopyPrompt}
                    className="h-8 px-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-background rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-97"
                  >
                    {copiedNotification ? <Check className="size-3.5 animate-bounce" /> : <Copy className="size-3.5" />}
                    {copiedNotification ? "COPIED" : "COPY AGENT PROMPT"}
                  </button>
                </div>
                <div className="flex-grow overflow-y-auto max-h-[350px] font-mono text-[9.5px] text-slate-350 leading-relaxed p-4 bg-slate-950/80 border border-slate-800/60 rounded-xl select-text whitespace-pre-wrap">
                  {deliverables.prompt}
                </div>
              </div>
            )}

          </div>

        </section>

      </main>

      {/* Brainstorm Whiteboard Quest Selector Modal */}
      {showBrainstormModal && brainstormAngles.length > 0 && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in select-none">
          <div className="bg-slate-950/95 border-2 border-amber-500/30 max-w-5xl w-full rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)] relative animate-zoom-in font-mono max-h-[90vh] flex flex-col">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
            
            <button 
              onClick={() => { playSynthSound("click"); setShowBrainstormModal(false); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer transition-colors animate-fade-in"
            >
              <X className="size-5" />
            </button>
            
            <div className="flex items-center gap-3 mb-1 select-none">
              <div className="p-2 bg-amber-950/40 border border-amber-800/40 rounded-lg text-amber-400">
                <Lightbulb className="size-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-mono text-amber-400 uppercase text-xs tracking-widest font-bold">
                  Rico's Brainstorm Whiteboard
                </h3>
                <p className="text-[10px] text-slate-400">
                  Select one of the 3 custom paths designed for your startup concept.
                </p>
              </div>
            </div>
            
            <div className="flex-grow overflow-y-auto p-1 mt-4 scrollbar-thin">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {brainstormAngles.map((angle, idx) => (
                  <div
                    key={angle.id}
                    onClick={() => {
                      if (isSimulating) return;
                      playSynthSound("complete");
                      setSelectedAngle(angle);
                      setShowBrainstormModal(false);
                    }}
                    className={`p-5 rounded-2xl border text-left cursor-pointer transition-all duration-300 hover:shadow-lg relative overflow-hidden group flex flex-col justify-between h-full ${
                      selectedAngle?.id === angle.id
                        ? "border-amber-500 bg-amber-500/[0.04] shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                        : "border-slate-800/80 bg-slate-900/10 hover:border-amber-500/50 hover:bg-slate-900/30"
                    }`}
                  >
                    {/* Active accent bar */}
                    {selectedAngle?.id === angle.id && (
                      <div className="absolute top-0 left-0 bottom-0 w-[4px] bg-amber-500" />
                    )}
                    
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-mono text-amber-500/80 font-bold uppercase tracking-wider">
                          QUEST 0{idx + 1}
                        </span>
                        {selectedAngle?.id === angle.id && (
                          <span className="text-[8px] font-mono bg-amber-500 text-[#020308] px-1.5 py-0.5 rounded font-bold">
                            SELECTED
                          </span>
                        )}
                      </div>
                      
                      <h4 className="font-mono text-xs font-bold text-white block group-hover:text-amber-400 transition-colors uppercase tracking-wide leading-snug">
                        {angle.title}
                      </h4>
                      <p className="text-[9.5px] text-slate-400 mt-1.5 leading-relaxed">
                        {angle.uvp}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5 mt-4 pt-3 border-t border-slate-800/60">
                      {angle.features.map((feat: string, fIdx: number) => (
                        <span key={fIdx} className="text-[9.5px] font-mono text-slate-400 flex items-start gap-2">
                          <div className="size-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0 animate-pulse" />
                          <span className="flex-1 leading-normal">{feat}</span>
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-900/60">
                      <button
                        type="button"
                        className={`w-full py-2 rounded-xl text-[10px] font-mono font-bold transition-all duration-200 cursor-pointer ${
                          selectedAngle?.id === angle.id
                            ? "bg-amber-500 text-[#020308] hover:bg-amber-400"
                            : "bg-slate-900 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                        }`}
                      >
                        {selectedAngle?.id === angle.id ? "Selected Path" : "Choose Path"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end gap-3 font-mono mt-5 pt-3 border-t border-slate-900 select-none">
              <button 
                onClick={() => setShowBrainstormModal(false)}
                className="bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white text-[10px] font-mono px-5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer active:scale-95"
              >
                CLOSE BOARD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Success Notification Dialog */}
      {successModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-950/90 border border-slate-850 max-w-md w-full rounded-2xl p-8 text-center shadow-[0_0_50px_rgba(16,185,129,0.15)] relative animate-zoom-in">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
            
            <button 
              onClick={() => setSuccessModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              <X className="size-4" />
            </button>
            <div className="size-16 rounded-full bg-emerald-950/30 border border-emerald-800/30 flex items-center justify-center mx-auto mb-5 animate-bounce">
              <Check className="size-9 text-emerald-400" />
            </div>
            <h3 className="font-mono text-emerald-400 uppercase text-sm tracking-widest font-bold mb-3">
              PRODUCT LEVEL UP!
            </h3>
            <p className="text-[11.5px] font-mono text-slate-300 leading-relaxed mb-6">
              {newProductFeedback}
            </p>
            <div className="flex justify-center font-mono">
              <button 
                onClick={() => setSuccessModalOpen(false)}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-background text-xs px-10 py-3 font-bold tracking-widest rounded-xl transition-all duration-200 shadow-md active:scale-95 cursor-pointer"
              >
                CONFIRM SPECS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global AI Configuration Settings Dialog */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-950/95 border border-slate-800/85 max-w-lg w-full rounded-2xl p-7 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative animate-zoom-in font-mono">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            
            <button 
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              <X className="size-4" />
            </button>
            
            <h3 className="font-mono text-cyan-400 uppercase text-xs tracking-widest font-bold mb-5 flex items-center gap-2">
              <Settings className="size-4 animate-[spin_8s_linear_infinite]" /> AI CONFIGURATION
            </h3>
            
            <div className="flex flex-col gap-4 text-xs text-slate-350 mb-6">
              {/* LLM Provider */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">LLM Provider:</label>
                <select
                  value={tempProvider}
                  onChange={(e) => {
                    const newProvider = e.target.value;
                    setTempProvider(newProvider);
                    if (newProvider === "gemini") setTempModel("gemini-1.5-flash");
                    else if (newProvider === "groq") setTempModel("llama-3.3-70b-specdec");
                    else if (newProvider === "openrouter") setTempModel("meta-llama/llama-3-8b-instruct:free");
                    else if (newProvider === "openai") setTempModel("gpt-4o-mini");
                    else if (newProvider === "moonshot") setTempModel("moonshot-v1-8k");
                  }}
                  className="bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 cursor-pointer"
                >
                  <option value="gemini">Google Gemini API (Default)</option>
                  <option value="groq">Groq Console API</option>
                  <option value="openrouter">OpenRouter API</option>
                  <option value="openai">OpenAI GPT API</option>
                  <option value="moonshot">Moonshot Kimi API</option>
                </select>
              </div>

              {/* Provider-Specific API Key */}
              {tempProvider === "gemini" && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">Gemini API Key:</label>
                  <input
                    type="password"
                    value={tempGeminiKey}
                    onChange={(e) => setTempGeminiKey(e.target.value)}
                    placeholder="Paste your Gemini key (AI Studio)"
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <span className="text-[8.5px] text-slate-500">
                    Get a key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer">Google AI Studio</a>.
                  </span>
                </div>
              )}

              {tempProvider === "groq" && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">Groq API Key:</label>
                  <input
                    type="password"
                    value={tempGroqKey}
                    onChange={(e) => setTempGroqKey(e.target.value)}
                    placeholder="Paste your Groq API key"
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <span className="text-[8.5px] text-slate-500">
                    Get a key from <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer">Groq Console Keys</a>.
                  </span>
                </div>
              )}

              {tempProvider === "openrouter" && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">OpenRouter API Key:</label>
                  <input
                    type="password"
                    value={tempOpenRouterKey}
                    onChange={(e) => setTempOpenRouterKey(e.target.value)}
                    placeholder="Paste your OpenRouter key"
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <span className="text-[8.5px] text-slate-500">
                    Get a key from <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer">OpenRouter Keys</a>.
                  </span>
                </div>
              )}

              {tempProvider === "openai" && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">OpenAI API Key:</label>
                  <input
                    type="password"
                    value={tempOpenAIKey}
                    onChange={(e) => setTempOpenAIKey(e.target.value)}
                    placeholder="Paste your OpenAI key (sk-...)"
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <span className="text-[8.5px] text-slate-500">
                    Get a key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer">OpenAI Platform Keys</a>.
                  </span>
                </div>
              )}

              {tempProvider === "moonshot" && (
                <div className="flex flex-col gap-1.5 animate-fade-in">
                  <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">Moonshot Kimi API Key:</label>
                  <input
                    type="password"
                    value={tempMoonshotKey}
                    onChange={(e) => setTempMoonshotKey(e.target.value)}
                    placeholder="Paste your Moonshot key"
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <span className="text-[8.5px] text-slate-500">
                    Get a key from <a href="https://platform.moonshot.cn/console/api-keys" target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer">Moonshot Console Keys</a>.
                  </span>
                </div>
              )}

              {/* Tavily API Key (Web Search) */}
              <div className="flex flex-col gap-1.5 border-t border-slate-900 pt-3.5">
                <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">Tavily API Key (Optional, for web search):</label>
                <input
                  type="password"
                  value={tempTavilyKey}
                  onChange={(e) => setTempTavilyKey(e.target.value)}
                  placeholder="Paste your Tavily API key"
                  className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                />
                <span className="text-[8.5px] text-slate-500">
                  Enables Rico to query search engines for live context.
                </span>
              </div>

              {/* AI Model Selection */}
              <div className="flex flex-col gap-1.5 border-t border-slate-900 pt-3.5">
                <label className="text-[9.5px] text-slate-400 uppercase tracking-wide">AI Model:</label>
                <select
                  value={
                    tempProvider === "gemini" && ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash", "gemini-2.5-flash"].includes(tempModel) ? tempModel :
                    tempProvider === "groq" && ["llama-3.3-70b-specdec", "mixtral-8x7b-32768", "llama-3.1-8b-instant", "gemma2-9b-it"].includes(tempModel) ? tempModel :
                    tempProvider === "openrouter" && ["meta-llama/llama-3-8b-instruct:free", "google/gemma-2-9b-it:free", "mistralai/mistral-7b-instruct:free", "qwen/qwen-2.5-72b-instruct:free", "meta-llama/llama-3.3-70b-instruct", "google/gemini-2.5-flash"].includes(tempModel) ? tempModel :
                    tempProvider === "openai" && ["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"].includes(tempModel) ? tempModel :
                    tempProvider === "moonshot" && ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"].includes(tempModel) ? tempModel :
                    "custom"
                  }
                  onChange={(e) => {
                    const selected = e.target.value;
                    if (selected !== "custom") {
                      setTempModel(selected);
                    } else {
                      setTempModel("");
                    }
                  }}
                  className="bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 cursor-pointer animate-fade-in"
                >
                  {tempProvider === "gemini" && (
                    <>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (FREE tier available)</option>
                      <option value="gemini-2.0-flash">Gemini 2.0 Flash (FREE tier available)</option>
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (FREE tier available)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    </>
                  )}
                  {tempProvider === "groq" && (
                    <>
                      <option value="llama-3.3-70b-specdec">Llama 3.3 70B (FREE Console API)</option>
                      <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant (FREE Console API)</option>
                      <option value="mixtral-8x7b-32768">Mixtral 8x7B (FREE Console API)</option>
                      <option value="gemma2-9b-it">Gemma 2 9B (FREE Console API)</option>
                    </>
                  )}
                  {tempProvider === "openrouter" && (
                    <>
                      <option value="meta-llama/llama-3-8b-instruct:free">Llama 3 8B Instruct (FREE)</option>
                      <option value="google/gemma-2-9b-it:free">Gemma 2 9B IT (FREE)</option>
                      <option value="mistralai/mistral-7b-instruct:free">Mistral 7B Instruct (FREE)</option>
                      <option value="qwen/qwen-2.5-72b-instruct:free">Qwen 2.5 72B Instruct (FREE)</option>
                      <option value="meta-llama/llama-3.3-70b-instruct">Llama 3.3 70B</option>
                      <option value="google/gemini-2.5-flash">Gemini 2.5 Flash</option>
                    </>
                  )}
                  {tempProvider === "openai" && (
                    <>
                      <option value="gpt-4o-mini">GPT-4o Mini</option>
                      <option value="gpt-4o">GPT-4o</option>
                      <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                    </>
                  )}
                  {tempProvider === "moonshot" && (
                    <>
                      <option value="moonshot-v1-8k">Moonshot v1 8K (kimi)</option>
                      <option value="moonshot-v1-32k">Moonshot v1 32K (kimi)</option>
                      <option value="moonshot-v1-128k">Moonshot v1 128K (kimi)</option>
                    </>
                  )}
                  <option value="custom">-- Custom Model ID --</option>
                </select>

                {/* Show custom model ID text box if selected custom model */}
                {(
                  tempProvider === "gemini" && !["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash", "gemini-2.5-flash"].includes(tempModel) ||
                  tempProvider === "groq" && !["llama-3.3-70b-specdec", "mixtral-8x7b-32768", "llama-3.1-8b-instant", "gemma2-9b-it"].includes(tempModel) ||
                  tempProvider === "openrouter" && !["meta-llama/llama-3-8b-instruct:free", "google/gemma-2-9b-it:free", "mistralai/mistral-7b-instruct:free", "qwen/qwen-2.5-72b-instruct:free", "meta-llama/llama-3.3-70b-instruct", "google/gemini-2.5-flash"].includes(tempModel) ||
                  tempProvider === "openai" && !["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"].includes(tempModel) ||
                  tempProvider === "moonshot" && !["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"].includes(tempModel)
                ) && (
                  <div className="flex flex-col gap-1 mt-1.5 animate-fade-in">
                    <label className="text-[9px] text-slate-400 uppercase tracking-wide">Input Custom Model ID:</label>
                    <input
                      type="text"
                      value={tempModel}
                      onChange={(e) => setTempModel(e.target.value)}
                      placeholder="e.g. owl-alpha or google/gemini-2.5-flash"
                      className="w-full bg-slate-900/60 border border-slate-850 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 font-mono mt-2">
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-slate-200 text-xs px-5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer active:scale-95"
              >
                CANCEL
              </button>
              <button 
                onClick={handleSaveSettings}
                className="bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-background text-xs px-7 py-2.5 font-bold rounded-xl transition-all duration-200 shadow-md cursor-pointer active:scale-95"
              >
                SAVE CONFIG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Toast Notification */}
      {showSaveToast && (
        <div className="fixed bottom-6 right-6 bg-slate-950/90 border border-emerald-500/40 px-4 py-3 rounded-xl shadow-[0_4px_20px_rgba(16,185,129,0.15)] flex items-center gap-2.5 z-50 animate-fade-in font-mono text-xs">
          <div className="size-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-emerald-400 font-bold">API configuration successfully saved!</span>
        </div>
      )}
    </div>
  );
}
