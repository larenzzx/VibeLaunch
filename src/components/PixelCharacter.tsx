import type { Agent } from "../lib/types";

interface PixelCharacterProps {
  agent: Agent;
}

export default function PixelCharacter({ agent }: PixelCharacterProps) {
  const { id, status } = agent;

  // Render floating indicators based on status
  const renderStatusBubble = () => {
    switch (status) {
      case "thinking":
        return (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-amber-400 text-[10px] text-amber-400 px-1 py-0.5 rounded font-mono font-bold animate-bounce shadow-md">
            💬 ?
          </div>
        );
      case "working":
        return (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-primary text-[8px] text-primary px-1 py-0.5 rounded font-mono font-bold animate-pulse shadow-md">
            &lt;/&gt;
          </div>
        );
      case "sleeping":
        return (
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="text-[8px] text-slate-400 font-mono font-bold animate-bounce" style={{ animationDelay: "0s" }}>z</span>
            <span className="text-[10px] text-slate-400 font-mono font-bold animate-bounce -mt-1" style={{ animationDelay: "0.2s" }}>Z</span>
            <span className="text-[12px] text-slate-400 font-mono font-bold animate-bounce -mt-1" style={{ animationDelay: "0.4s" }}>Z</span>
          </div>
        );
      default:
        return null;
    }
  };

  // Select pixel character styling based on agent ID
  const renderPixelSprite = () => {
    // Rico (Brainstormer) - Orange Spiky Hair, Green Shirt, Blue Pants
    if (id === "brainstormer") {
      return (
        <svg 
          viewBox="0 0 16 22" 
          className="w-12 h-16 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]"
          shapeRendering="crispEdges"
        >
          {/* Hair - Orange */}
          <rect x="3" y="1" width="10" height="5" fill="#f59e0b" />
          <rect x="4" y="0" width="2" height="1" fill="#d97706" />
          <rect x="10" y="0" width="2" height="1" fill="#d97706" />
          
          {/* Head - Skin */}
          <rect x="4" y="5" width="8" height="6" fill="#fed7aa" />
          
          {/* Eyes - Black & White pixel */}
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="5" y="7" width="1" height="2" fill="#000000" />
          <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="7" width="1" height="2" fill="#000000" />
          
          {/* Mouth - Red */}
          <rect x="7" y="9" width="2" height="1" fill="#f43f5e" />
          
          {/* Torso/Shirt - Green */}
          <rect x="3" y="11" width="10" height="6" fill="#10b981" />
          <rect x="2" y="11" width="1" height="4" fill="#059669" /> {/* Left Arm */}
          <rect x="13" y="11" width="1" height="4" fill="#059669" /> {/* Right Arm */}
          
          {/* Lightbulb Logo on Shirt - Yellow */}
          <rect x="7" y="13" width="2" height="2" fill="#eab308" />
          
          {/* Legs/Pants - Dark Blue */}
          <rect x="4" y="17" width="3" height="4" fill="#2563eb" />
          <rect x="9" y="17" width="3" height="4" fill="#2563eb" />
          
          {/* Shoes - Black */}
          <rect x="3" y="21" width="4" height="1" fill="#1e293b" />
          <rect x="9" y="21" width="4" height="1" fill="#1e293b" />
        </svg>
      );
    }

    // Elena (Architect) - Purple Hair, Blue Coat, Glasses
    if (id === "architect") {
      return (
        <svg 
          viewBox="0 0 16 22" 
          className="w-12 h-16 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]"
          shapeRendering="crispEdges"
        >
          {/* Hair - Purple ponytail */}
          <rect x="3" y="2" width="10" height="4" fill="#8b5cf6" />
          <rect x="2" y="4" width="2" height="5" fill="#7c3aed" /> {/* ponytail */}
          
          {/* Head - Skin */}
          <rect x="4" y="5" width="8" height="6" fill="#ffedd5" />
          
          {/* Red Glasses frame */}
          <rect x="4" y="7" width="8" height="1" fill="#ef4444" />
          <rect x="4" y="8" width="3" height="1" fill="#ef4444" />
          <rect x="9" y="8" width="3" height="1" fill="#ef4444" />
          
          {/* Eyes - Black */}
          <rect x="5" y="8" width="1" height="1" fill="#000000" />
          <rect x="10" y="8" width="1" height="1" fill="#000000" />
          
          {/* Mouth */}
          <rect x="7" y="10" width="2" height="1" fill="#ec4899" />
          
          {/* Coat - Dark Blue */}
          <rect x="3" y="11" width="10" height="7" fill="#1d4ed8" />
          <rect x="2" y="11" width="1" height="5" fill="#1e40af" />
          <rect x="13" y="11" width="1" height="5" fill="#1e40af" />
          
          {/* Shirt tie - White/Gray */}
          <rect x="7" y="11" width="2" height="3" fill="#e2e8f0" />
          <rect x="7" y="14" width="2" height="1" fill="#94a3b8" />
          
          {/* Pants - Dark Gray */}
          <rect x="4" y="18" width="3" height="3" fill="#374151" />
          <rect x="9" y="18" width="3" height="3" fill="#374151" />
          
          {/* Shoes */}
          <rect x="3" y="21" width="4" height="1" fill="#111827" />
          <rect x="9" y="21" width="4" height="1" fill="#111827" />
        </svg>
      );
    }

    // Liko (Designer) - Pink Bob, Yellow/Orange Shirt, Headband
    if (id === "designer") {
      return (
        <svg 
          viewBox="0 0 16 22" 
          className="w-12 h-16 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]"
          shapeRendering="crispEdges"
        >
          {/* Hair - Pink bob */}
          <rect x="3" y="2" width="10" height="7" fill="#ec4899" />
          <rect x="2" y="5" width="1" height="5" fill="#db2777" />
          <rect x="13" y="5" width="1" height="5" fill="#db2777" />
          
          {/* Cyan Headband */}
          <rect x="3" y="2" width="10" height="1" fill="#06b6d4" />
          
          {/* Head - Skin */}
          <rect x="4" y="5" width="8" height="6" fill="#ffedd5" />
          
          {/* Eyes - Blue */}
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="5" y="7" width="1" height="2" fill="#06b6d4" />
          <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="7" width="1" height="2" fill="#06b6d4" />
          
          {/* Mouth */}
          <rect x="7" y="9" width="2" height="1" fill="#f43f5e" />
          
          {/* Shirt - Yellow Orange */}
          <rect x="3" y="12" width="10" height="6" fill="#f97316" />
          <rect x="2" y="12" width="1" height="4" fill="#ea580c" />
          <rect x="13" y="12" width="1" height="4" fill="#ea580c" />
          
          {/* Leggings - Purple */}
          <rect x="4" y="18" width="3" height="3" fill="#7e22ce" />
          <rect x="9" y="18" width="3" height="3" fill="#7e22ce" />
          
          {/* Shoes - White */}
          <rect x="3" y="21" width="4" height="1" fill="#f1f5f9" />
          <rect x="9" y="21" width="4" height="1" fill="#f1f5f9" />
        </svg>
      );
    }

    // Sven (Prompt Engineer) - Dark Hacker Hoodie & Goggles
    return (
      <svg 
        viewBox="0 0 16 22" 
        className="w-12 h-16 drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]"
        shapeRendering="crispEdges"
      >
        {/* Dark Hoodie Cap */}
        <rect x="3" y="1" width="10" height="6" fill="#1f2937" />
        <rect x="4" y="0" width="8" height="1" fill="#111827" />
        
        {/* Head - Skin inside Hood */}
        <rect x="5" y="5" width="6" height="5" fill="#fef08a" />
        
        {/* Cyber Neon Green Goggles */}
        <rect x="4" y="6" width="8" height="2" fill="#22c55e" />
        <rect x="5" y="6" width="2" height="2" fill="#ffffff" />
        <rect x="9" y="6" width="2" height="2" fill="#ffffff" />
        
        {/* Mouth */}
        <rect x="7" y="9" width="2" height="1" fill="#111827" />
        
        {/* Hoodie Body - Charcoal */}
        <rect x="3" y="11" width="10" height="7" fill="#374151" />
        <rect x="2" y="11" width="1" height="5" fill="#1f2937" />
        <rect x="13" y="11" width="1" height="5" fill="#1f2937" />
        
        {/* Neon Green Code lines on hoodie */}
        <rect x="5" y="13" width="6" height="1" fill="#22c55e" />
        
        {/* Pants - Black */}
        <rect x="4" y="18" width="3" height="3" fill="#111827" />
        <rect x="9" y="18" width="3" height="3" fill="#111827" />
        
        {/* Shoes - Green */}
        <rect x="3" y="21" width="4" height="1" fill="#22c55e" />
        <rect x="9" y="21" width="4" height="1" fill="#22c55e" />
      </svg>
    );
  };

  // Determine walk cycle bobbing animations
  const walkBobClass = status === "walking" ? "animate-[bounce_0.6s_infinite]" : "";

  return (
    <div className={`relative flex flex-col items-center select-none ${walkBobClass}`}>
      {renderStatusBubble()}
      {renderPixelSprite()}
    </div>
  );
}
