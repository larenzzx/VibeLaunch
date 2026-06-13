import { useState, useEffect } from "react";

interface PixelFurnitureProps {
  type: "whiteboard" | "desk-brainstormer" | "desk-architect" | "desk-designer" | "desk-prompt-engineer" | "coffee" | "plant" | "arcade";
}

export default function PixelFurniture({ type }: PixelFurnitureProps) {
  
  // Custom steam cloud state for coffee machine
  const [steamTick, setSteamTick] = useState(0);
  useEffect(() => {
    if (type !== "coffee") return;
    const interval = setInterval(() => {
      setSteamTick(prev => (prev + 1) % 3);
    }, 800);
    return () => clearInterval(interval);
  }, [type]);

  const renderSprite = () => {
    switch (type) {
      
      // 8-Bit Whiteboard
      case "whiteboard":
        return (
          <svg viewBox="0 0 24 20" className="w-16 h-12" shapeRendering="crispEdges">
            {/* Stand legs */}
            <rect x="5" y="14" width="2" height="6" fill="#475569" />
            <rect x="17" y="14" width="2" height="6" fill="#475569" />
            <rect x="3" y="19" width="6" height="1" fill="#334155" />
            <rect x="15" y="19" width="6" height="1" fill="#334155" />
            
            {/* Board Frame */}
            <rect x="2" y="1" width="20" height="14" fill="#334155" />
            <rect x="3" y="2" width="18" height="12" fill="#f8fafc" />
            
            {/* Eraser Tray */}
            <rect x="6" y="14" width="12" height="1" fill="#64748b" />
            
            {/* Mock Diagram (Boxes & Lines in blue/red pixels) */}
            <rect x="5" y="4" width="4" height="3" fill="#3b82f6" /> {/* Box 1 */}
            <rect x="15" y="4" width="4" height="3" fill="#10b981" /> {/* Box 2 */}
            <rect x="10" y="9" width="4" height="3" fill="#f59e0b" /> {/* Box 3 */}
            
            {/* Connecting lines */}
            <rect x="9" y="5" width="6" height="1" fill="#94a3b8" />
            <rect x="7" y="7" width="3" height="3" fill="#94a3b8" />
            <rect x="14" y="7" width="3" height="3" fill="#94a3b8" />
          </svg>
        );

      // Rico's Brainstormer Desk
      case "desk-brainstormer":
        return (
          <svg viewBox="0 0 20 18" className="w-12 h-10" shapeRendering="crispEdges">
            {/* Desk Wood base */}
            <rect x="2" y="8" width="16" height="2" fill="#b45309" />
            <rect x="3" y="10" width="2" height="8" fill="#78350f" />
            <rect x="15" y="10" width="2" height="8" fill="#78350f" />
            
            {/* Glowing yellow notebook (Brainstorming) */}
            <rect x="4" y="6" width="4" height="2" fill="#fbbf24" />
            <rect x="5" y="5" width="2" height="1" fill="#eab308" />
            
            {/* Pencil holder - Cyan */}
            <rect x="13" y="5" width="2" height="3" fill="#06b6d4" />
            <rect x="13" y="4" width="1" height="1" fill="#ef4444" />
            
            {/* Laptop - Gray */}
            <rect x="7" y="3" width="5" height="3" fill="#64748b" />
            <rect x="7" y="6" width="5" height="2" fill="#94a3b8" />
            <rect x="8" y="4" width="3" height="2" fill="#fbbf24" className="animate-pulse" /> {/* Glowing screen */}
          </svg>
        );

      // Elena's System Architect Desk
      case "desk-architect":
        return (
          <svg viewBox="0 0 20 18" className="w-12 h-10" shapeRendering="crispEdges">
            {/* Desk base */}
            <rect x="2" y="8" width="16" height="2" fill="#b45309" />
            <rect x="3" y="10" width="2" height="8" fill="#78350f" />
            <rect x="15" y="10" width="2" height="8" fill="#78350f" />
            
            {/* Blueprints / paper stack */}
            <rect x="4" y="6" width="5" height="2" fill="#60a5fa" />
            <rect x="5" y="5" width="4" height="2" fill="#eff6ff" />
            
            {/* Large CRT monitor - Blue glow */}
            <rect x="10" y="2" width="6" height="5" fill="#475569" />
            <rect x="11" y="3" width="4" height="3" fill="#00e5ff" className="animate-pulse" />
            <rect x="12" y="7" width="2" height="1" fill="#334155" />
          </svg>
        );

      // Liko's Designer Desk
      case "desk-designer":
        return (
          <svg viewBox="0 0 20 18" className="w-12 h-10" shapeRendering="crispEdges">
            {/* Desk base */}
            <rect x="2" y="8" width="16" height="2" fill="#b45309" />
            <rect x="3" y="10" width="2" height="8" fill="#78350f" />
            <rect x="15" y="10" width="2" height="8" fill="#78350f" />
            
            {/* Color swatches */}
            <rect x="4" y="7" width="2" height="1" fill="#ec4899" />
            <rect x="6" y="7" width="2" height="1" fill="#3b82f6" />
            <rect x="8" y="7" width="2" height="1" fill="#00ff66" />
            
            {/* Sketch pad */}
            <rect x="3" y="6" width="4" height="1" fill="#f8fafc" />
            
            {/* Dual screens - Pink/Orange glow */}
            <rect x="11" y="2" width="6" height="5" fill="#475569" />
            <rect x="12" y="3" width="4" height="3" fill="#ec4899" />
            <rect x="13" y="7" width="2" height="1" fill="#334155" />
          </svg>
        );

      // Sven's Prompt Engineer Desk
      case "desk-prompt-engineer":
        return (
          <svg viewBox="0 0 20 18" className="w-12 h-10" shapeRendering="crispEdges">
            {/* Desk base */}
            <rect x="2" y="8" width="16" height="2" fill="#b45309" />
            <rect x="3" y="10" width="2" height="8" fill="#78350f" />
            <rect x="15" y="10" width="2" height="8" fill="#78350f" />
            
            {/* Glowing matrix code sheets */}
            <rect x="4" y="6" width="4" height="2" fill="#22c55e" />
            
            {/* Cyber Terminal monitor - Green matrix glow */}
            <rect x="10" y="2" width="6" height="5" fill="#111827" />
            <rect x="11" y="3" width="4" height="3" fill="#00ff66" className="animate-pulse" />
            <rect x="12" y="7" width="2" height="1" fill="#1f2937" />
          </svg>
        );

      // Espresso Coffee Machine (Steaming)
      case "coffee":
        return (
          <div className="relative flex flex-col items-center">
            {/* Animated Steam Clouds */}
            <div className="h-6 relative w-8">
              <span 
                className={`absolute bottom-0 text-[10px] text-slate-400 font-bold transition-all duration-500 ${
                  steamTick === 0 ? "left-2 opacity-80 scale-100" : steamTick === 1 ? "left-3 bottom-2 opacity-40 scale-110" : "left-1 bottom-4 opacity-0 scale-75"
                }`}
              >
                ~
              </span>
              <span 
                className={`absolute bottom-0 text-[8px] text-slate-400 font-bold transition-all duration-500 delay-200 ${
                  steamTick === 1 ? "left-4 opacity-80 scale-100" : steamTick === 2 ? "left-2 bottom-3 opacity-40 scale-110" : "left-3 bottom-4 opacity-0 scale-75"
                }`}
              >
                ~
              </span>
            </div>
            
            {/* 8-bit Coffee Maker Sprite */}
            <svg viewBox="0 0 16 16" className="w-10 h-10" shapeRendering="crispEdges">
              {/* Machine Body */}
              <rect x="2" y="1" width="12" height="14" fill="#334155" />
              <rect x="3" y="0" width="10" height="1" fill="#1e293b" />
              
              {/* Dispenser chamber */}
              <rect x="4" y="5" width="8" height="6" fill="#0f172a" />
              <rect x="5" y="4" width="6" height="1" fill="#64748b" />
              
              {/* Little red status lights */}
              <rect x="4" y="2" width="2" height="1" fill="#ef4444" className="animate-pulse" />
              <rect x="7" y="2" width="2" height="1" fill="#22c55e" />
              
              {/* Red mug / Coffee cup */}
              <rect x="7" y="9" width="3" height="2" fill="#ef4444" />
              <rect x="6" y="9" width="1" height="1" fill="#dc2626" />
            </svg>
          </div>
        );

      // Glowing Cyber-Fern plant
      case "plant":
        return (
          <svg viewBox="0 0 16 16" className="w-8 h-8" shapeRendering="crispEdges">
            {/* Pot */}
            <rect x="5" y="11" width="6" height="4" fill="#94a3b8" />
            <rect x="4" y="10" width="8" height="1" fill="#cbd5e1" />
            
            {/* Foliage leaves - Neon & deep green */}
            <rect x="7" y="7" width="2" height="3" fill="#10b981" />
            <rect x="5" y="8" width="2" height="2" fill="#059669" />
            <rect x="9" y="8" width="2" height="2" fill="#059669" />
            
            {/* Top leaves - Light neon glow */}
            <rect x="6" y="5" width="4" height="2" fill="#00ff66" className="animate-pulse" />
            <rect x="7" y="3" width="2" height="2" fill="#00ff66" />
          </svg>
        );

      // Retro Arcade Cabinet
      case "arcade":
        return (
          <svg viewBox="0 0 16 22" className="w-10 h-14" shapeRendering="crispEdges">
            {/* Cabinet body */}
            <rect x="2" y="3" width="12" height="19" fill="#1e1b4b" /> {/* Indigo frame */}
            <rect x="1" y="5" width="1" height="15" fill="#db2777" /> {/* Pink side trim */}
            <rect x="14" y="5" width="1" height="15" fill="#db2777" />
            
            {/* Marquee title board */}
            <rect x="2" y="0" width="12" height="3" fill="#f43f5e" />
            <rect x="4" y="1" width="8" height="1" fill="#ffffff" className="animate-pulse" />
            
            {/* The CRT game screen */}
            <rect x="3" y="4" width="10" height="7" fill="#0f172a" />
            <rect x="4" y="5" width="8" height="5" fill="#00e5ff" className="animate-pulse" />
            
            {/* Controls panel */}
            <rect x="2" y="11" width="12" height="2" fill="#f43f5e" />
            <rect x="4" y="12" width="1" height="1" fill="#eab308" /> {/* Joystick */}
            <rect x="9" y="12" width="2" height="1" fill="#00ff66" /> {/* Action buttons */}
            
            {/* Coin Door panel */}
            <rect x="5" y="15" width="6" height="5" fill="#111827" />
            <rect x="6" y="16" width="1" height="2" fill="#ef4444" /> {/* Red glowing coin slot */}
            <rect x="9" y="16" width="1" height="2" fill="#ef4444" />
          </svg>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="iso-billboard select-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)]">
      {renderSprite()}
    </div>
  );
}
