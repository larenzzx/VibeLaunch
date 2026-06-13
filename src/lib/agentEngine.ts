import type { TechStack, TargetAgent, ProjectDeliverables } from "./types";

// 1. Brainstormer logic - outputs 3 creative angles based on user's input
export function generateBrainstormAngles(input: string) {
  const cleanInput = input.trim() || "Task Planner";
  const keywords = cleanInput.split(/\s+/).filter(w => w.length > 3).map(w => w.replace(/[^a-zA-Z]/g, ""));
  const primaryWord = keywords[0] || "Aegis";
  const capWord = primaryWord.charAt(0).toUpperCase() + primaryWord.slice(1).toLowerCase();

  return [
    {
      id: "angle-1",
      title: `⚡ ${capWord}Flow: High-Velocity dashboard`,
      uvp: "A keyboard-driven, minimal interface that cuts down click latency for daily operations.",
      features: [
        "Interactive command menu (CMD+K) for total keyboard control.",
        "Local-first state syncing using IndexDB for offline autonomy.",
        "Visual feedback canvas mapping event correlations in real time."
      ]
    },
    {
      id: "angle-2",
      title: `🕹️ ${capWord}Craft: Gamified Workspace`,
      uvp: "Turns boring workflows into a retro RPG quest board that rewards completion with animations.",
      features: [
        "Evolving pixel-art avatars representing project velocity.",
        "Interactive dashboard structured like a 16-bit video game layout.",
        "Sound-reactive ambient soundboard that synthesizes focus frequencies."
      ]
    },
    {
      id: "angle-3",
      title: `🦾 ${capWord}Agent: Swarm Orchestrator`,
      uvp: "Splits complex projects into modular task boards operated by mock team avatars.",
      features: [
        "Visual isometric office grid displaying simulated agent threads.",
        "Automatic code boilerplate builder mapping files-by-files.",
        "One-click executable markdown checklists for CLI code generators."
      ]
    }
  ];
}

// Helper to determine the target agent label
export function getAgentLabel(agent: TargetAgent): string {
  switch (agent) {
    case "cli-agent":
      return "CLI Agent (Claude Code, Antigravity, Aider)";
    case "sandbox-agent":
      return "Browser Sandbox (Bolt.new, Lovable, v0)";
    case "ide-chat":
      return "IDE Chat Assistant (Cursor, Copilot)";
    case "universal":
    default:
      return "Universal Coder (Works in any setup)";
  }
}

// Helper to generate custom folder trees based on selected stack
export function getFolderTree(stack: TechStack, customName?: string): string {
  if (stack === "custom" && customName) {
    return `my-project/
├── public/
├── src/
│   ├── components/      # Modular layout components
│   ├── services/        # API and helper utilities
│   ├── state/           # Global state contexts
│   └── index.css        # Custom styles
├── package.json
└── config.json          # Configured for: ${customName}`;
  }

  switch (stack) {
    case "vanilla":
      return `my-project/
├── index.html           # Document DOM layout
├── styles.css           # Vanilla styling overrides
├── app.js               # Application logic core
└── assets/              # Icons and images`;
    case "vue-vite":
      return `my-app/
├── public/
├── src/
│   ├── assets/
│   ├── components/      # Vue components
│   ├── views/           # Page views
│   ├── App.vue          # Main layout mount
│   └── main.ts
├── package.json
└── vite.config.ts`;
    case "nextjs-pages":
      return `my-app/
├── public/
├── src/
│   ├── pages/           # Pages routing (e.g. index.tsx, _app.tsx)
│   ├── components/      # UI components
│   ├── styles/          # globals.css
│   └── lib/             # Backend endpoints & DB schemas
├── package.json
└── next.config.js`;
    case "nextjs-app":
      return `my-app/
├── public/
├── src/
│   ├── app/             # App Router components & pages
│   │   ├── api/         # Backend JSON routers
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/      # Atomic UI components
│   ├── lib/             # Database clients and services
│   └── styles/          # tailwind.css directives
├── package.json
└── tailwind.config.ts`;
    case "vite-react":
    default:
      return `my-app/
├── public/
├── src/
│   ├── components/      # UI cards, buttons, sidebars
│   ├── hooks/           # useLocalStorage hooks
│   ├── lib/             # Services & helper functions
│   ├── App.tsx          # Router layout core
│   ├── main.tsx         # Render mount
│   └── index.css        # Tailwind directives
├── package.json
├── tsconfig.json
└── vite.config.ts`;
  }
}

// 2. Deliverables compiler - builds the actual PRD and the copy-pasteable prompt blueprint
export function generateDeliverables(
  title: string,
  uvp: string,
  features: string[],
  stack: TechStack,
  agent: TargetAgent,
  customTechStack?: string
): ProjectDeliverables {
  
  const stackLabel = stack === "custom" && customTechStack ? customTechStack : 
    stack === "vite-react" ? "Vite + React + TS" :
    stack === "nextjs-app" ? "Next.js (App Router)" :
    stack === "nextjs-pages" ? "Next.js (Pages Router)" :
    stack === "vue-vite" ? "Vite + Vue + TS" :
    stack === "vanilla" ? "HTML + Plain JS + Vanilla CSS" : "Custom Stack";

  const agentLabel = getAgentLabel(agent);
  const fileStructure = getFolderTree(stack, customTechStack);

  // Build the complete PRD
  const prd = `# 📄 Product Requirement Document (PRD)
## PROJECT: ${title}

---

### 1. Executive Summary & UVP
* **Vision**: ${uvp}
* **Target Stack**: **${stackLabel}**
* **Deployment Target**: Optimized for Vercel/Netlify environments.
* **Target Agent Platform**: Generated specifically for **${agentLabel}** code executors.

---

### 2. Core Functional Requirements
${features.map((f, i) => `${i + 1}. **${f.split(":")[0]}**: ${f.split(":")[1] || f}`).join("\n")}
4. **State Persistence**: Automatic backup to browser LocalStorage on state modification.
5. **Aesthetics**: Premium dark-mode cyber design system with glowing borders and micro-transitions.

---

### 3. File System Architecture
\`\`\`text
${fileStructure}
\`\`\`

---

### 4. Database Schema / Type Declarations
\`\`\`typescript
export interface AppState {
  id: string;
  timestamp: string;
  status: "active" | "archived" | "completed";
  data: Record<string, any>;
}

export interface UserPreferences {
  theme: "dark" | "cyberpunk" | "cozy";
  soundEffects: boolean;
  developerMode: boolean;
}
\`\`\`

---

### 5. Non-Functional Specifications
* **A11y (Accessibility)**: Strict WAI-ARIA tags on all buttons, forms, and canvas layers.
* **Performance**: Under 1s Initial load time; zero unnecessary React re-renders on inputs.
* **TS Safety**: Zero use of \`any\` keywords; strict typings on all interfaces.
`;

  // Build customized instructions based on the Agent style
  let agentInstructions = "";

  if (agent === "cli-agent") {
    agentInstructions = `### STEP 1: INITIALIZATION
1. Run initialization shell command to bootstrap the codebase:
   \`\`\`bash
   # Initialize project base
   ${stack === "vanilla" 
     ? "mkdir my-project && cd my-project && touch index.html styles.css app.js" 
     : stack === "nextjs-app"
     ? "npx -y create-next-app@latest ./ --ts --tailwind --src-dir --app --import-alias \"@/*\" --eslint"
     : stack === "nextjs-pages"
     ? "npx -y create-next-app@latest ./ --ts --tailwind --src-dir --no-app --import-alias \"@/*\" --eslint"
     : stack === "vue-vite"
     ? "npx -y create-vite@latest ./ --template vue-ts --no-interactive"
     : stack === "custom"
     ? `# Command to initialize: ${stackLabel}`
     : "npx -y create-vite@latest ./ --template react-ts --no-interactive"}
   \`\`\`
2. Install auxiliary utilities:
   \`\`\`bash
   ${stack === "vanilla" ? "# No package installations required" : "npm install lucide-react class-variance-authority clsx tailwind-merge"}
   \`\`\`
3. Setup Tailwind CSS (Vite / Next configuration if applicable)...

### STEP 2: BUILD FILES IN SEQUENCE
Run compile/build tests after writing each block to guarantee zero lint/type issues:
1. Create core TypeScript interfaces file \`src/lib/types.ts\`.
2. Write state managers & local utilities.
3. Build atomic UI components.
4. Mount UI containers.`;
  } else if (agent === "sandbox-agent") {
    agentInstructions = `### STEP 1: DEFINE DEPENDENCIES
Ensure your workspace includes the following packages inside \`package.json\`:
\`\`\`json
"dependencies": {
  "lucide-react": "^0.300.0",
  "clsx": "^2.0.0",
  "tailwind-merge": "^2.0.0",
  "class-variance-authority": "^0.7.0"
}
\`\`\`

### STEP 2: FILE TREE GENERATION
Generate the following file configurations directly in your virtual directory:
1. **Types Configurations**: Declare schemas.
2. **Design Tokens**: Set up Tailwind variables.
3. **Core layout containers**: Layout sidebars, headers, and tabs.
4. **App entry**: Connect routers and hooks.`;
  } else if (agent === "ide-chat") {
    agentInstructions = `### APPLICATION BUILD WALKTHROUGH
I want to build this application in Cursor/Copilot chat. Please provide me the full contents of the files one by one.

1. **Prompt 1**: "Please create a strict typescript types file containing data schemas under \`src/lib/types.ts\`."
2. **Prompt 2**: "Let's create the core utility files, mock generators, and local storage state controllers under \`src/lib/services.ts\`."
3. **Prompt 3**: "Build the UI component files. Provide me code block split guidelines for Card, Buttons, and Grid elements."
4. **Prompt 4**: "Now, integrate the pages inside the App root component, binding all state callbacks and style keyframes."`;
  } else {
    agentInstructions = `### COMPILATION CHECKLIST
1. **Initialize Project Layout**: Boot dependencies, set up styling config (Tailwind or custom CSS).
2. **Setup Types & Interfaces**: Enforce complete type-safety.
3. **Build Core Services**: Debouncers, APIs, and Storage helpers.
4. **Build UI Elements**: Cards, text area, progress bars, and portfolio lists.
5. **Final Integration**: Mount index loaders, run build commands.`;
  }

  const prompt = `# ⚡ EXECUTION BLUEPRINT: BUILD ${title.toUpperCase()}
## TARGET CODER: ${agentLabel.toUpperCase()}
## TECH STACK: ${stackLabel.toUpperCase()}

You are an expert software engineer. Follow the step-by-step instructions below to build the project. Run builds after every code modification to verify zero compilation errors.

---

${agentInstructions}

---

### STEP A: TS DEFINITIONS
Create types file containing:
\`\`\`typescript
export interface Incident {
  id: string;
  name: string;
  severity: "low" | "medium" | "high" | "critical";
  logSource: string;
  timestamp: string;
}
\`\`\`

---

### STEP B: CORE LOGIC & ALGORITHMS
Create code utility containing:
- State extraction algorithms.
- LocalStorage backup and recovery functions.

---

### STEP C: INTERACTIVE UI COMPONENTS
Build the following presentational layouts:
1. **Sidebar Navigation**: Fixed container, lists workspaces, triggers theme changes.
2. **Telemetry Cards**: Neon border styling, displays stats.
3. **Interactive Console**: Terminal-themed text box.

---

### STEP D: INTEGRATION
Bind state hooks and render layouts inside main page. Ensure that:
* Clicking any interactive element triggers a clean CSS transition.
* All clickable elements explicitly declare \`cursor: pointer\`.
`;

  return { prd, prompt, fileStructure };
}

// 3. Simulation Step Scheduler
export function getSimulationSteps(title: string, stack: TechStack, agent: TargetAgent, customTechStack?: string) {
  const stackLabel = 
    stack === "custom" && customTechStack ? customTechStack :
    stack === "vite-react" ? "Vite React" :
    stack === "nextjs-app" ? "Next.js App" :
    stack === "nextjs-pages" ? "Next.js Pages" :
    stack === "vue-vite" ? "Vite Vue" :
    stack === "vanilla" ? "HTML Vanilla" : "Custom Stack";

  const agentLabel = 
    agent === "cli-agent" ? "CLI Agent" :
    agent === "sandbox-agent" ? "Sandbox Agent" :
    agent === "ide-chat" ? "IDE Assistant" : "Universal Coder";

  return [
    {
      agentId: "brainstormer",
      message: "Brainstormer initiating sequence. Analyzing user requirements and market gaps...",
      x: 3,
      y: 2,
      status: "thinking" as const,
      logType: "brainstormer" as const
    },
    {
      agentId: "brainstormer",
      message: `Rico heading to whiteboard to sketch conceptual angles for "${title}"...`,
      x: 5,
      y: 1, // Whiteboard
      status: "working" as const,
      logType: "brainstormer" as const
    },
    {
      agentId: "architect",
      message: `Elena walking to whiteboard to assess structural requirements and ${stackLabel} stack...`,
      x: 4,
      y: 1, // Left whiteboard
      status: "thinking" as const,
      logType: "architect" as const
    },
    {
      agentId: "designer",
      message: "Liko heading to whiteboard to outline UI layouts, responsive zones, and wireframes...",
      x: 6,
      y: 1, // Right whiteboard
      status: "thinking" as const,
      logType: "designer" as const
    },
    {
      agentId: "brainstormer",
      message: "Rico presenting finalized UVP & features. Team alignment confirmed!",
      x: 5,
      y: 1,
      status: "working" as const,
      logType: "brainstormer" as const
    },
    {
      agentId: "architect",
      message: `Elena returning to desk to architect folder structures and schema files for ${stackLabel}...`,
      x: 7,
      y: 2, // Desk
      status: "working" as const,
      logType: "architect" as const
    },
    {
      agentId: "designer",
      message: "Liko returning to desk to compile Tailwind CSS v4 design tokens and color swatches...",
      x: 2,
      y: 7, // Desk
      status: "working" as const,
      logType: "designer" as const
    },
    {
      agentId: "prompt-engineer",
      message: `Sven walking to whiteboard to extract specifications and structure the execution prompt for ${agentLabel}...`,
      x: 5,
      y: 1, // Whiteboard
      status: "thinking" as const,
      logType: "prompt-engineer" as const
    },
    {
      agentId: "prompt-engineer",
      message: `Sven returning to desk to assemble step-by-step instructions for ${agentLabel}...`,
      x: 7,
      y: 7, // Desk
      status: "working" as const,
      logType: "prompt-engineer" as const
    },
    {
      agentId: "system",
      message: "All compiler stages completed! Deliverable package compiled successfully.",
      x: 5,
      y: 5,
      status: "idle" as const,
      logType: "system" as const
    }
  ];
}
