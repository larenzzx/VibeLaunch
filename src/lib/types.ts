// VibeLaunch AI Type Definitions

export type TechStack = "vite-react" | "nextjs-app" | "nextjs-pages" | "vue-vite" | "vanilla" | "custom";
export type TargetAgent = "cli-agent" | "sandbox-agent" | "ide-chat" | "universal";

export interface Agent {
  id: string;
  name: string;
  role: "brainstormer" | "architect" | "designer" | "prompt-engineer";
  roleLabel: string;
  avatarColor: string;
  x: number; // Isometric grid coordinate X (0-10)
  y: number; // Isometric grid coordinate Y (0-10)
  status: "idle" | "walking" | "thinking" | "working" | "sleeping";
  currentTask?: string;
}

export interface OfficeUpgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  purchased: boolean;
  effect: string;
  icon: string;
}

export interface ActivityLog {
  timestamp: string;
  agentName?: string;
  message: string;
  type: "system" | "brainstormer" | "architect" | "designer" | "prompt-engineer" | "upgrade";
}

export interface ProjectIdea {
  id: string;
  title: string;
  rawInput: string;
  selectedAngle: string;
  techStack: TechStack;
  customTechStack?: string;
  targetAgent: TargetAgent;
}

export interface ProjectDeliverables {
  prd: string;
  prompt: string;
  fileStructure: string;
}
