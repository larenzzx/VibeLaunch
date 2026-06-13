// 🤖 AI Service: Handles Gemini, Groq, OpenRouter, OpenAI, Moonshot & Tavily Search Integrations

export function getProvider(): string {
  return localStorage.getItem("vibelaunch_provider") || "gemini";
}

export function saveProvider(provider: string) {
  localStorage.setItem("vibelaunch_provider", provider);
}

export function getGeminiKey(): string {
  return localStorage.getItem("vibelaunch_gemini_key") || "";
}

export function saveGeminiKey(key: string) {
  localStorage.setItem("vibelaunch_gemini_key", key.trim());
}

export function getGroqKey(): string {
  return localStorage.getItem("vibelaunch_groq_key") || "";
}

export function saveGroqKey(key: string) {
  localStorage.setItem("vibelaunch_groq_key", key.trim());
}

export function getOpenRouterKey(): string {
  return localStorage.getItem("vibelaunch_openrouter_key") || "";
}

export function saveOpenRouterKey(key: string) {
  localStorage.setItem("vibelaunch_openrouter_key", key.trim());
}

export function getOpenAIKey(): string {
  return localStorage.getItem("vibelaunch_openai_key") || "";
}

export function saveOpenAIKey(key: string) {
  localStorage.setItem("vibelaunch_openai_key", key.trim());
}

export function getMoonshotKey(): string {
  return localStorage.getItem("vibelaunch_moonshot_key") || "";
}

export function saveMoonshotKey(key: string) {
  localStorage.setItem("vibelaunch_moonshot_key", key.trim());
}

export function getTavilyKey(): string {
  return localStorage.getItem("vibelaunch_tavily_key") || "";
}

export function saveTavilyKey(key: string) {
  localStorage.setItem("vibelaunch_tavily_key", key.trim());
}

export function getSelectedModel(): string {
  const provider = getProvider();
  const storedModel = localStorage.getItem("vibelaunch_model");
  
  if (storedModel) return storedModel;
  
  // Return default model based on provider if none is stored
  if (provider === "groq") return "llama-3.3-70b-specdec";
  if (provider === "openrouter") return "meta-llama/llama-3-8b-instruct:free";
  if (provider === "openai") return "gpt-4o-mini";
  if (provider === "moonshot") return "moonshot-v1-8k";
  return "gemini-1.5-flash";
}

export function saveSelectedModel(model: string) {
  localStorage.setItem("vibelaunch_model", model);
}

function getBaseUrl(provider: string): string {
  const isLocal = typeof window !== 'undefined' && 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isLocal) {
    if (provider === "gemini") return "/api-gemini";
    if (provider === "groq") return "/api-groq";
    if (provider === "openrouter") return "/api-openrouter";
    if (provider === "openai") return "/api-openai";
    if (provider === "moonshot") return "/api-moonshot";
    if (provider === "tavily") return "/api-tavily";
  }

  if (provider === "gemini") return "https://generativelanguage.googleapis.com";
  if (provider === "groq") return "https://api.groq.com";
  if (provider === "openrouter") return "https://openrouter.ai";
  if (provider === "openai") return "https://api.openai.com";
  if (provider === "moonshot") return "https://api.moonshot.cn";
  if (provider === "tavily") return "https://api.tavily.com";
  return "";
}

// 1. Tavily Search Integration
export async function searchWeb(query: string): Promise<string> {
  const apiKey = getTavilyKey();
  if (!apiKey) return "";

  try {
    const baseUrl = getBaseUrl("tavily");
    const response = await fetch(`${baseUrl}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: "basic",
        max_results: 3,
      }),
    });

    if (!response.ok) {
      console.warn("Tavily search request failed.");
      return "";
    }

    const data = await response.json();
    if (data && data.results) {
      return data.results
        .map((r: any) => `Source: ${r.title}\nURL: ${r.url}\nContent: ${r.content}`)
        .join("\n\n");
    }
  } catch (error) {
    console.error("Tavily Search Error:", error);
  }
  return "";
}

// 2. Core LLM caller (routes to Gemini, Groq, or OpenRouter)
async function callLLM(prompt: string): Promise<string> {
  const provider = getProvider();

  if (provider === "gemini") {
    const apiKey = getGeminiKey();
    if (!apiKey) throw new Error("Missing Gemini API Key. Configure it in Settings.");
    
    const model = getSelectedModel();
    const baseUrl = getBaseUrl("gemini");
    const endpoint = `${baseUrl}/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) throw new Error("Empty response from Gemini API.");
    return content;
  }

  if (provider === "groq") {
    const apiKey = getGroqKey();
    if (!apiKey) throw new Error("Missing Groq API Key. Configure it in Settings.");

    const model = getSelectedModel();
    const baseUrl = getBaseUrl("groq");
    const endpoint = `${baseUrl}/openai/v1/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from Groq API.");
    return content;
  }

  if (provider === "openrouter") {
    const apiKey = getOpenRouterKey();
    if (!apiKey) throw new Error("Missing OpenRouter API Key. Configure it in Settings.");

    const model = getSelectedModel();
    const baseUrl = getBaseUrl("openrouter");
    const endpoint = `${baseUrl}/api/v1/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "VibeLaunch AI"
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from OpenRouter API.");
    return content;
  }

  if (provider === "openai") {
    const apiKey = getOpenAIKey();
    if (!apiKey) throw new Error("Missing OpenAI API Key. Configure it in Settings.");

    const model = getSelectedModel();
    const baseUrl = getBaseUrl("openai");
    const endpoint = `${baseUrl}/v1/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from OpenAI API.");
    return content;
  }

  if (provider === "moonshot") {
    const apiKey = getMoonshotKey();
    if (!apiKey) throw new Error("Missing Moonshot Kimi API Key. Configure it in Settings.");

    const model = getSelectedModel();
    const baseUrl = getBaseUrl("moonshot");
    const endpoint = `${baseUrl}/v1/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Moonshot API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from Moonshot API.");
    return content;
  }

  throw new Error("Invalid LLM provider configured.");
}

// Helper to check if any active API Key is configured
export function hasActiveKey(): boolean {
  const provider = getProvider();
  if (provider === "gemini") return !!getGeminiKey();
  if (provider === "groq") return !!getGroqKey();
  if (provider === "openrouter") return !!getOpenRouterKey();
  if (provider === "openai") return !!getOpenAIKey();
  if (provider === "moonshot") return !!getMoonshotKey();
  return false;
}

// Helper to extract JSON from markdown code blocks or chat preambles
function extractJSON(text: string, type: "array" | "object"): string {
  const trimmed = text.trim();
  
  // Try parsing directly first
  try {
    JSON.parse(trimmed);
    return trimmed;
  } catch (e) {}

  // Try extracting using code blocks first
  const matchCodeBlock = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (matchCodeBlock && matchCodeBlock[1]) {
    try {
      const blockContent = matchCodeBlock[1].trim();
      JSON.parse(blockContent);
      return blockContent;
    } catch (e) {}
  }

  // Fallback bracket matching to strip any leading/trailing chat dialogue
  if (type === "array") {
    const firstBracket = text.indexOf("[");
    const lastBracket = text.lastIndexOf("]");
    if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      const cand = text.slice(firstBracket, lastBracket + 1).trim();
      try {
        JSON.parse(cand);
        return cand;
      } catch (e) {}
    }
  } else {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const cand = text.slice(firstBrace, lastBrace + 1).trim();
      try {
        JSON.parse(cand);
        return cand;
      } catch (e) {}
    }
  }

  // Clean code block ticks and hope for the best
  return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

// 3. Real AI Brainstormer
export async function aiBrainstorm(userInput: string, webContext?: string) {
  const prompt = `You are Rico, the startup brainstormer agent.
The user wants to build an app or solve a problem.
User's input: "${userInput}"
${webContext ? `\n--- WEBPAGE SEARCH CONTEXT ---\n${webContext}\n--- END SEARCH CONTEXT ---\n` : ""}

Brainstorm exactly 3 creative, high-potential product angles to solve this problem.
Return a valid JSON array of objects, containing exactly 3 objects.
Each object must have these keys:
- "id": string (e.g. "angle-1", "angle-2", "angle-3")
- "title": string (a short, catchy title with an emoji prefix, e.g. "⚡ EcoGov: Civic Action Portal")
- "uvp": string (a compelling, clear one-sentence unique value proposition)
- "features": array of 3 strings (three distinct, concrete features)

Do not return any markdown formatting outside the JSON block. Return ONLY the raw JSON array.`;

  const responseText = await callLLM(prompt);
  let parsed: any;
  
  try {
    const cleaned = extractJSON(responseText, "array");
    parsed = JSON.parse(cleaned);
  } catch (e) {
    console.warn("Array parsing failed in brainstorm response, attempting object parser...", e);
    try {
      const cleanedObj = extractJSON(responseText, "object");
      parsed = JSON.parse(cleanedObj);
    } catch (e2) {
      console.error("All JSON extraction methods failed for response:", responseText);
      throw new Error(`Failed to extract valid JSON data from AI response: ${responseText.slice(0, 150)}...`);
    }
  }

  // Handle LLM nesting array in a root object key (e.g. { "angles": [...] } or { "quests": [...] })
  if (parsed && !Array.isArray(parsed)) {
    const arrayKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
    if (arrayKey) {
      parsed = parsed[arrayKey];
    } else if (parsed.title || parsed.uvp) {
      parsed = [parsed]; // Wrap single returned object in an array
    }
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("AI brainstorm failed to return a list of angles.");
  }

  // Normalize structure to guarantee no undefined layout properties
  return parsed.slice(0, 3).map((item: any, idx: number) => {
    // 1. Resolve Title
    let title = "";
    const possibleTitles = [
      item.title, item.title_refined, item.Title, 
      item.name, item.Name, item.product_name, item.projectName,
      item.angle, item.Angle, item.concept, item.Concept
    ];
    for (const val of possibleTitles) {
      if (val && typeof val === "string" && val.trim().length > 0) {
        title = val.trim();
        break;
      }
    }
    if (!title) title = `💡 Startup Angle ${idx + 1}`;

    // 2. Resolve UVP
    let uvp = "";
    const possibleUvps = [
      item.uvp, item.UVP, item.valueProposition, item.value_proposition, 
      item.description, item.Description, item.uvp_statement,
      item.pitch, item.Summary, item.summary, item.details, item.Details
    ];
    for (const val of possibleUvps) {
      if (val && typeof val === "string" && val.trim().length > 0) {
        uvp = val.trim();
        break;
      }
    }
    if (!uvp) uvp = "A custom compiled startup quest.";

    // 3. Resolve Features
    let features: string[] = [];
    const possibleFeatures = [
      item.features, item.Features, item.key_features, item.keyFeatures,
      item.feature_list, item.benefits, item.specs, item.detailsList,
      item.points, item.bulletPoints, item.bullets
    ];
    for (const val of possibleFeatures) {
      if (val) {
        if (Array.isArray(val) && val.length > 0) {
          features = val.map(f => String(f).trim());
          break;
        } else if (typeof val === "string" && val.trim().length > 0) {
          features = val.split(/[,\n]/).map(f => f.trim()).filter(f => f.length > 0);
          break;
        }
      }
    }
    if (features.length === 0) {
      features = ["Key Feature 1", "Key Feature 2", "Key Feature 3"];
    }

    return {
      id: item.id || `angle-${idx + 1}`,
      title,
      uvp,
      features
    };
  });
}

// 4. Real AI Refinement Feedback
export async function aiRefineAngle(selectedAngle: { title: string; uvp: string; features: string[] }, feedback: string) {
  const prompt = `You are Rico, the startup brainstormer agent.
The user selected the following product angle:
Title: "${selectedAngle.title}"
UVP: "${selectedAngle.uvp}"
Features:
${selectedAngle.features.map((f, i) => `${i + 1}. ${f}`).join("\n")}

The user wants to refactor or refine this idea with this feedback:
Feedback: "${feedback}"

Refine the selected product angle based on this feedback. Make the app highly tailored to the user's feedback.
Return a valid JSON object containing:
- "title": string (refined catchy title with emoji)
- "uvp": string (refined UVP)
- "features": array of 3 strings (refined features)

Do not return any markdown formatting outside the JSON block. Return ONLY the raw JSON object.`;

  const responseText = await callLLM(prompt);
  try {
    const cleaned = extractJSON(responseText, "object");
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON parsing failed for refine angle response:", responseText, e);
    throw new Error(`Failed to parse refined specs response: ${responseText.slice(0, 150)}...`);
  }
}

// 5. Real AI Deliverables compiler
export async function aiCompileDeliverables(
  title: string,
  uvp: string,
  features: string[],
  stackLabel: string,
  agentLabel: string,
  fileStructure: string
) {
  const prompt = `You are Elena (Architect), Liko (Designer), and Sven (Prompt Engineer) cooperating to compile the final specifications.
Selected Product Angle:
Title: "${title}"
UVP: "${uvp}"
Features:
${features.map((f, i) => `${i + 1}. ${f}`).join("\n")}

Tech Stack: "${stackLabel}"
Target Coder Agent Style: "${agentLabel}"

Generate two main sections of specifications:
1. Product Requirement Document (PRD) in Markdown. Include Executive Summary & UVP, Core Functional Requirements (specifically explaining each features), detailed File System Architecture (specifically styled for ${stackLabel} with this file tree:\n${fileStructure}), relational Database Schema or State Interfaces (typescript declarations), and Non-Functional Specifications (performance, TS safety, a11y). Make it extremely specific to this project (do not use generic placeholders!).
2. Execution Prompt Blueprint for ${agentLabel}. This is a copy-pasteable instruction sheet that guides the coder agent to build the app step-by-step. It should contain specific folder structures, step-by-step terminal initialization commands, specific typescript interface code blocks, and visual component integration instructions for this exact project.

Return a valid JSON object with exactly these keys:
- "prd": string (the full markdown PRD content)
- "prompt": string (the full markdown execution prompt content)

Do not return any markdown formatting outside the JSON block. Return ONLY the raw JSON object.`;

  const responseText = await callLLM(prompt);
  try {
    const cleaned = extractJSON(responseText, "object");
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON parsing failed for deliverables response:", responseText, e);
    throw new Error(`Failed to parse compiler deliverables: ${responseText.slice(0, 150)}...`);
  }
}
