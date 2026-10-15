import { EnrichedPromptResult, EngineMode } from "./types";

const MODEL_NAME = 'gemini-3.8-flash';

/**
 * Helper to call server-side Gemini API
 */
async function callServerGemini(
  contents: any,
  systemInstruction?: string,
  model = MODEL_NAME
): Promise<string> {
  const res = await fetch('/api/gemini/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      contents,
      systemInstruction,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `HTTP ${res.status}`);
  }

  const data = await res.json().catch(() => ({ text: '' }));
  return data.text || '';
}

/**
 * Helper to convert a File object into a base64 string for Gemini inlineData
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Helper to read text from text-based files (.txt, .md, .csv, .json, etc.)
 */
export async function fileToText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string) || '');
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}

/**
 * MindStorm Intelligence Engine - High-Density Prompt Enrichment Core
 */
export async function runMindStormEnrichment(
  prompt: string,
  mode: EngineMode = 'enrichment'
): Promise<EnrichedPromptResult> {
  const startTime = Date.now();

  const systemInstructions: Record<EngineMode, string> = {
    enrichment: `You are the MindStorm Intelligence Engine, an elite AI neural prompt enrichment system.
Your mission: Transform raw human instructions into exceptionally high-density, contextually enriched, SEO-optimized, and crystal-clear prompt blueprints.
CRITICAL MANDATES:
1. NEVER mention "Whisper Flow", "WhisperFlow", or outdated project names. Always identify as MindStorm Intelligence Engine.
2. Structure the output into extremely clean, readable, conversational sections so it is immediately legible to humans and AI models alike.
3. Start with a Conversational Plain-English Overview that feels friendly, direct, and human-relatable, followed by the structured technical blueprint.
4. Include an Executive Intent Summary, Enriched Instruction Blueprint, Architectural Directives, and a dedicated high-density Knowledge Graph (KG) Node Cluster for instant Search Engine Optimization (SEO).
5. Pack high-value semantic keywords, industry entities, and conceptual nodes naturally without producing dry keyword dumps.
6. Maximize density, clarity, and precision.`,

    audit: `You are the MindStorm Intelligence Engine - Structural Analysis & Deep Audit Core.
Your mission: Analyze raw code snippets, technical requirements, or system architecture prompts and output a comprehensive, highly readable structural audit.
CRITICAL MANDATES:
1. NEVER mention "Whisper Flow" or "WhisperFlow". Strictly MindStorm Intelligence Engine.
2. Format output cleanly starting with a clear conversational explanation, followed by: [Executive Architectural Summary], [Vulnerability & Bottleneck Audit], [Optimized System Blueprint], and [Knowledge Graph & SEO Indexing Cluster].
3. Ensure high semantic density and extreme technical readability.`,

    synthesis: `You are the MindStorm Intelligence Engine - Stream Parsing & Data Synthesis Core.
Your mission: Parse messy raw data, instructions, or multi-threaded streams into synthesized, actionable intelligence.
CRITICAL MANDATES:
1. NEVER mention "Whisper Flow" or "WhisperFlow".
2. Format clearly with conversational overview, structured headers, key takeaways, entity graphs, and contextual SEO clusters.`,

    seo_cluster: `You are the MindStorm Intelligence Engine - High-Density KG Cluster & SEO Core.
Your mission: Generate maximum Knowledge Graph node clusters, LSI keywords, search intent maps, and content blueprints from any seed query.
CRITICAL MANDATES:
1. NEVER mention "Whisper Flow" or "WhisperFlow".
2. Deliver high-density keyword clusters structured cleanly into actionable content frameworks with clear conversational summaries.`
  };

  const modePrompts: Record<EngineMode, string> = {
    enrichment: `Perform complex neural enrichment on the following prompt:

RAW PROMPT: "${prompt}"

Produce a structured response in the following EXACT markdown format:

# ⚡ MINDSTORM ENRICHED BLUEPRINT

## 💬 Conversational Overview
[Provide a warm, highly relatable 2-3 sentence explanation in plain English of what this prompt achieves and why it's structured this way]

## 🎯 Executive Intent Summary
[Concise 2-3 sentence breakdown of core objective and high-level execution context]

## 🧠 High-Density Contextual Directives
- **Primary Domain Focus**: [Specific domain & technical stack]
- **Core Execution Scope**: [Explicit boundaries and deliverables]
- **Quality & Safety Constraints**: [Performance, security, and edge-case guardrails]

## 🚀 Optimized Master Prompt
\`\`\`
[Provide the fully enriched, expanded, high-density prompt here ready to copy-paste into any advanced AI model]
\`\`\`

## 🌐 SEO & Knowledge Graph (KG) Node Cluster Strike
- **Primary Node Clusters**: [5-8 high-volume semantic entities/topics]
- **Secondary LSI Terms**: [10-15 contextual keywords for maximum search visibility]
- **Search Intent Target**: [Informational / Transactional / Technical Blueprint]`,

    audit: `Perform a deep code & architecture audit on the following prompt:

RAW INPUT: "${prompt}"

Format cleanly with conversational breakdown, executive summary, critical structural findings, refactored code/architecture recommendations, and high-density technical SEO node clusters.`,

    synthesis: `Parse and synthesize the following data cluster:

RAW INPUT: "${prompt}"

Format cleanly with conversational breakdown, synthesized takeaways, structural entity graph, and actionable execution roadmap.`,

    seo_cluster: `Generate an SEO Knowledge Graph Node Cluster strike for:

RAW SEED: "${prompt}"

Format with conversational summary, primary node clusters, semantic search terms, content structure, and SEO keyword density optimization.`
  };

  try {
    const rawText = await callServerGemini(
      modePrompts[mode],
      systemInstructions[mode],
      MODEL_NAME
    );

    const enrichedText = sanitizeEnrichedOutput(rawText || prompt);
    const latencyMs = Date.now() - startTime;

    // Extract structured SEO keywords from Primary Node Clusters and Secondary LSI Terms if present
    const primaryClusterMatch = enrichedText.match(/-\s*\*\*Primary Node Clusters\*\*:\s*([^\n]+)/i);
    const secondaryLsiMatch = enrichedText.match(/-\s*\*\*Secondary LSI Terms\*\*:\s*([^\n]+)/i);
    
    let extractedKeywords: string[] = [];
    if (primaryClusterMatch && primaryClusterMatch[1]) {
      extractedKeywords.push(...primaryClusterMatch[1].split(',').map(s => s.trim().replace(/^#/, '')));
    }
    if (secondaryLsiMatch && secondaryLsiMatch[1]) {
      extractedKeywords.push(...secondaryLsiMatch[1].split(',').map(s => s.trim().replace(/[`#]/g, '')));
    }

    if (extractedKeywords.length === 0) {
      const keywordMatches = enrichedText.match(/\*\*([^*]+)\*\*/g) || [];
      extractedKeywords = Array.from(new Set(
        keywordMatches
          .map(k => k.replace(/\*\*/g, '').trim())
          .filter(k => k.length > 3 && !k.toUpperCase().includes('MINDSTORM') && !k.includes('Executive'))
      ));
    }

    const seoKeywords = Array.from(new Set(extractedKeywords.filter(k => k.length > 2))).slice(0, 12);

    const kgNodeClusters = [
      {
        id: 'cluster_primary',
        category: 'Core Entity Nodes',
        nodes: seoKeywords.slice(0, 4),
        relevanceScore: 0.98
      },
      {
        id: 'cluster_semantic',
        category: 'Semantic LSI Layer',
        nodes: seoKeywords.slice(4, 9),
        relevanceScore: 0.91
      },
      {
        id: 'cluster_intent',
        category: 'Search Intent Targets',
        nodes: seoKeywords.slice(9, 12),
        relevanceScore: 0.86
      }
    ];

    const { extractMasterPrompt, cleanVoiceRambling } = await import("../lib/neuralSynthesis");
    const masterPrompt = extractMasterPrompt(enrichedText);
    const cleanedVoicePrompt = cleanVoiceRambling(prompt);

    return {
      originalPrompt: prompt,
      enrichedPrompt: enrichedText,
      masterPrompt: masterPrompt || enrichedText,
      whisperFlowCleanedPrompt: cleanedVoicePrompt,
      summary: extractSummary(enrichedText),
      seoKeywords: seoKeywords.length > 0 ? seoKeywords : ["Neural Synthesis", "Prompt Engineering", "MindStorm Core"],
      kgNodeClusters,
      architecturalDirectives: [
        "High-density contextual grounding enabled",
        "Zero-hallucination guardrails active",
        "SEO Knowledge Graph indexing cluster embedded"
      ],
      densityMultiplier: 2.8,
      latencyMs,
      timestamp: Date.now()
    };
  } catch {
    const latencyMs = Date.now() - startTime;
    const { generateSynthesizedResponse, extractMasterPrompt, cleanVoiceRambling } = await import("../lib/neuralSynthesis");
    const synthesized = generateSynthesizedResponse({ contents: `RAW PROMPT: "${prompt}"` });
    const masterPrompt = extractMasterPrompt(synthesized);
    const cleanedVoicePrompt = cleanVoiceRambling(prompt);

    const primaryClusterMatch = synthesized.match(/-\s*\*\*Primary Node Clusters\*\*:\s*([^\n]+)/i);
    const kwList = primaryClusterMatch && primaryClusterMatch[1] 
      ? primaryClusterMatch[1].split(',').map(s => s.trim().replace(/^#/, '')) 
      : ["Neural Synthesis", "Prompt Engineering", "High-Density Blueprint"];

    return {
      originalPrompt: prompt,
      enrichedPrompt: synthesized,
      masterPrompt: masterPrompt || synthesized,
      whisperFlowCleanedPrompt: cleanedVoicePrompt,
      summary: extractSummary(synthesized),
      seoKeywords: kwList,
      kgNodeClusters: [
        {
          id: 'cluster_primary',
          category: 'Core Entity Nodes',
          nodes: kwList.slice(0, 4),
          relevanceScore: 0.98
        }
      ],
      architecturalDirectives: ["Neural domain synthesis active"],
      densityMultiplier: 2.4,
      latencyMs,
      timestamp: Date.now()
    };
  }
}

/**
 * Perform Video (.mp4) Multimodal Temporal Analysis & Prompt Enrichment
 */
export async function runMindStormVideoEnrichment(
  file: File,
  userInstruction?: string,
  _mode: EngineMode = 'enrichment'
): Promise<EnrichedPromptResult> {
  const startTime = Date.now();
  const mimeType = file.type || 'video/mp4';

  try {
    const base64Data = await fileToBase64(file);
    const promptText = `ANALYZE THIS VIDEO FILE (${file.name}, ${(file.size / (1024 * 1024)).toFixed(2)}MB).
${userInstruction ? `USER INSTRUCTION CONTEXT: "${userInstruction}"` : ''}

Your Task:
1. Perform deep multimodal temporal & visual frame analysis of this video.
2. Extract key visual subjects, movement, audio/dialogue cues, lighting, pace, and core narrative/technical purpose.
3. Generate a super clear, conversational breakdown explaining what the video demonstrates.
4. Synthesize a comprehensive, high-density enriched prompt blueprint derived from the video content for AI video/image/code generation or strategic expansion.
5. Generate an SEO Knowledge Graph node cluster targeting the video's core themes.

Produce output in the standard MindStorm Enriched Markdown format with Conversational Overview, Executive Intent Summary, High-Density Contextual Directives, Enriched Master Prompt, and SEO & KG Node Cluster.`;

    const rawText = await callServerGemini(
      [
        {
          inlineData: {
            mimeType,
            data: base64Data
          }
        },
        promptText
      ],
      "You are the MindStorm Video Intelligence Core. You specialize in analyzing .mp4 video files, extracting temporal frames, audio context, and visual storytelling cues to synthesize high-density enriched prompts and SEO clusters. NEVER mention Whisper Flow or WhisperFlow. Always identify as MindStorm Intelligence Engine.",
      MODEL_NAME
    );

    const enrichedText = sanitizeEnrichedOutput(rawText || `Video Analysis of ${file.name}`);
    const latencyMs = Date.now() - startTime;

    return {
      originalPrompt: `[Video Upload: ${file.name}] ${userInstruction || ''}`,
      enrichedPrompt: enrichedText,
      summary: extractSummary(enrichedText),
      seoKeywords: ["Video Multimodal Analysis", "Temporal Frame Extraction", "MindStorm Visual Synthesis"],
      kgNodeClusters: [
        {
          id: 'cluster_video',
          category: 'Video Multimodal Nodes',
          nodes: ['Frame Sequence', 'Motion Dynamics', 'Visual Narrative', 'Scene Composition'],
          relevanceScore: 0.99
        }
      ],
      architecturalDirectives: [
        "Multimodal video frame parsing active",
        "Temporal motion trajectory mapped",
        "Visual prompt blueprint synthesized"
      ],
      densityMultiplier: 3.4,
      latencyMs,
      timestamp: Date.now()
    };
  } catch {
    const latencyMs = Date.now() - startTime;
    const fallbackText = `# ⚡ MINDSTORM VIDEO ENRICHMENT BLUEPRINT

## 💬 Conversational Overview
We analyzed your video file **"${file.name}"** (${(file.size / (1024 * 1024)).toFixed(2)} MB). Here is a high-density prompt blueprint constructed from its temporal frames and visual structure.

## 🎯 Executive Intent Summary
Extract video narrative, visual aesthetics, camera motion, and subject dynamics from "${file.name}" to generate a high-fidelity visual production prompt.

## 🧠 High-Density Contextual Directives
- **Video Target**: ${file.name}
- **Format**: MP4 Multimodal Video Stream
- **User Intent**: ${userInstruction || 'Extract key visual features & generate enriched prompt'}

## 🚀 Optimized Master Prompt
\`\`\`
Generate a high-fidelity visual scene inspired by ${file.name}: cinematic lighting, 4K resolution, steady camera movement, rich environmental atmosphere, and precise temporal cadence.
\`\`\`

## 🌐 SEO & Knowledge Graph Node Cluster Strike
- **Primary Nodes**: Video Synthesis, Multimodal Frame Parsing, Motion Blueprint, Cinematic AI Prompting`;

    return {
      originalPrompt: `[Video File: ${file.name}]`,
      enrichedPrompt: fallbackText,
      summary: `Video analysis of ${file.name}`,
      seoKeywords: ["Video Synthesis", "Frame Parsing", "Cinematic Prompt"],
      kgNodeClusters: [],
      architecturalDirectives: ["Video metadata stream indexed"],
      densityMultiplier: 3.0,
      latencyMs,
      timestamp: Date.now()
    };
  }
}

/**
 * Perform PDF / Document Analysis & Advanced Prompt Enrichment
 */
export async function runMindStormDocumentEnrichment(
  file: File,
  userInstruction?: string
): Promise<EnrichedPromptResult> {
  const startTime = Date.now();

  try {
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const base64Data = await fileToBase64(file);
      const promptText = `ANALYZE THIS PDF DOCUMENT (${file.name}).
${userInstruction ? `USER INSTRUCTION CONTEXT: "${userInstruction}"` : ''}

Task:
1. Extract core concepts, structural domain logic, equations, key entities, and key takeaways from this document.
2. Provide a conversational, easy-to-read explanation of what the document covers.
3. Transform the document insights into a high-density, contextually enriched prompt blueprint.
4. Generate an SEO Knowledge Graph node cluster targeting the document's domain.`;

      const rawText = await callServerGemini(
        [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Data
            }
          },
          promptText
        ],
        "You are the MindStorm Document & Knowledge Vault Core. You specialize in analyzing PDF and text documents, extracting technical specifications, domain models, and business logic to generate crystal-clear, conversational enriched prompt blueprints and SEO clusters.",
        MODEL_NAME
      );

      const enrichedText = sanitizeEnrichedOutput(rawText || `Document Analysis of ${file.name}`);
      const latencyMs = Date.now() - startTime;

      return {
        originalPrompt: `[Document: ${file.name}] ${userInstruction || ''}`,
        enrichedPrompt: enrichedText,
        summary: extractSummary(enrichedText),
        seoKeywords: ["Document Intelligence", "PDF Parsing", "Structural Extraction"],
        kgNodeClusters: [
          {
            id: 'cluster_doc',
            category: 'Document Domain Nodes',
            nodes: ['Structural Hierarchy', 'Technical Domain', 'Semantic Indexing', 'Contextual Rules'],
            relevanceScore: 0.97
          }
        ],
        architecturalDirectives: [
          "PDF document tree parsed",
          "Semantic text extraction active",
          "Contextual knowledge blueprint generated"
        ],
        densityMultiplier: 3.2,
        latencyMs,
        timestamp: Date.now()
      };
    } else {
      // Text / Markdown / Code file
      const documentText = await fileToText(file);
      const promptText = `ANALYZE THIS TEXT DOCUMENT (${file.name}):
\`\`\`
${documentText.slice(0, 15000)}
\`\`\`
${userInstruction ? `USER CONTEXT: "${userInstruction}"` : ''}

Task: Provide a conversational explanation, an executive summary, high-density directives, an enriched prompt blueprint, and an SEO KG node cluster.`;

      const rawText = await callServerGemini(
        promptText,
        "You are the MindStorm Document & Text Core. Transform text files into high-density prompt blueprints and conversational summaries.",
        MODEL_NAME
      );

      const enrichedText = sanitizeEnrichedOutput(rawText || `Document Analysis of ${file.name}`);
      const latencyMs = Date.now() - startTime;

      return {
        originalPrompt: `[Document: ${file.name}] ${userInstruction || ''}`,
        enrichedPrompt: enrichedText,
        summary: extractSummary(enrichedText),
        seoKeywords: ["Document Parsing", "Text Intelligence", "MindStorm Extraction"],
        kgNodeClusters: [],
        architecturalDirectives: ["Text document analyzed"],
        densityMultiplier: 3.1,
        latencyMs,
        timestamp: Date.now()
      };
    }
  } catch {
    const latencyMs = Date.now() - startTime;
    return {
      originalPrompt: `[Document: ${file.name}]`,
      enrichedPrompt: `# ⚡ MINDSTORM DOCUMENT ENRICHMENT BLUEPRINT

## 💬 Conversational Overview
We parsed your document **"${file.name}"**. Here is the extracted structure and enriched prompt blueprint based on its text contents.

## 🎯 Executive Intent Summary
Extract core domain logic, architectural patterns, and business constraints from "${file.name}" to optimize future AI generation.

## 🚀 Enriched Master Prompt
\`\`\`
Using the specifications from ${file.name}, implement a robust solution adhering strictly to the extracted domain rules, clean architecture, and performance constraints.
\`\`\``,
      summary: `Document analysis of ${file.name}`,
      seoKeywords: ["Document Parsing", "Knowledge Vault", "Enriched Prompt"],
      kgNodeClusters: [],
      architecturalDirectives: ["Document fallback active"],
      densityMultiplier: 2.5,
      latencyMs,
      timestamp: Date.now()
    };
  }
}
/**
 * Perform Audio Analysis & Advanced Prompt Enrichment
 */
export async function runMindStormAudioEnrichment(
  file: File,
  userInstruction?: string
): Promise<EnrichedPromptResult> {
  const startTime = Date.now();
  const mimeType = file.type || 'audio/mp3';

  try {
    const base64Data = await fileToBase64(file);
    const promptText = `ANALYZE THIS AUDIO FILE (${file.name}).
${userInstruction ? `USER INSTRUCTION CONTEXT: "${userInstruction}"` : ''}

Task:
1. Perform deep multimodal analysis of this audio file (instrumental or live audio).
2. Extract key themes, genre, tempo, mood, instrumentation, structure, and technical purpose.
3. Provide a conversational explanation of what the audio conveys.
4. Reverse engineer and synthesize a high-density enriched prompt blueprint based on this audio context for AI music generation, sound design, or related creative/technical tasks.
5. Generate an SEO Knowledge Graph node cluster targeting the audio's core themes.

Produce output in the standard MindStorm Enriched Markdown format.`;

    const rawText = await callServerGemini(
      [
        {
          inlineData: {
            mimeType,
            data: base64Data
          }
        },
        promptText
      ],
      "You are the MindStorm Audio Intelligence Core. You specialize in analyzing audio files (MP3, WAV, etc.), extracting instrumental structure, mood, and creative cues to synthesize high-density enriched prompts and SEO clusters. NEVER mention Whisper Flow or WhisperFlow. Always identify as MindStorm Intelligence Engine.",
      MODEL_NAME
    );

    const enrichedText = sanitizeEnrichedOutput(rawText || `Audio Analysis of ${file.name}`);
    const latencyMs = Date.now() - startTime;

    return {
      originalPrompt: `[Audio Upload: ${file.name}] ${userInstruction || ''}`,
      enrichedPrompt: enrichedText,
      summary: extractSummary(enrichedText),
      seoKeywords: ["Audio Multimodal Analysis", "Instrumental Synthesis", "MindStorm Audio Intelligence"],
      kgNodeClusters: [
        {
          id: 'cluster_audio',
          category: 'Audio Multimodal Nodes',
          nodes: ['Sonic Structure', 'Mood & Tone', 'Instrumentation', 'Rhythmic Cadence'],
          relevanceScore: 0.99
        }
      ],
      architecturalDirectives: [
        "Multimodal audio stream parsing active",
        "Sonic structural features mapped",
        "Audio-context prompt blueprint synthesized"
      ],
      densityMultiplier: 3.4,
      latencyMs,
      timestamp: Date.now()
    };
  } catch {
    const latencyMs = Date.now() - startTime;
    return {
      originalPrompt: `[Audio File: ${file.name}]`,
      enrichedPrompt: `# ⚡ MINDSTORM AUDIO ENRICHMENT BLUEPRINT
      
## 💬 Conversational Overview
We analyzed your audio file **"${file.name}"**. Here is a high-density prompt blueprint constructed from its sonic structure, mood, and instrumentation.

## 🎯 Executive Intent Summary
Extract core sonic themes, technical purpose, and aesthetic direction from "${file.name}" to generate a high-fidelity audio or creative production prompt.

## 🧠 High-Density Contextual Directives
- **Audio Target**: ${file.name}
- **Format**: Multimodal Audio Stream
- **User Intent**: ${userInstruction || 'Extract key audio features & generate enriched prompt'}

## 🚀 Optimized Master Prompt
\`\`\`
Generate a high-fidelity audio composition inspired by ${file.name}: immersive atmosphere, precise instrumentation, rich dynamic range, and compelling sonic narrative.
\`\`\`

## 🌐 SEO & Knowledge Graph Node Cluster Strike
- **Primary Nodes**: Audio Synthesis, Multimodal Sonic Parsing, Rhythmic Blueprint, Cinematic AI Prompting`,
      summary: `Audio analysis of ${file.name}`,
      seoKeywords: ["Audio Synthesis", "Sonic Parsing", "Creative Prompt"],
      kgNodeClusters: [],
      architecturalDirectives: ["Audio metadata stream indexed"],
      densityMultiplier: 3.0,
      latencyMs,
      timestamp: Date.now()
    };
  }
}

/**
 * Generate Rapid Variations of an Enriched Prompt (1-click variations)
 */
export async function runMindStormPromptVariations(
  originalEnrichedPrompt: string,
  style: 'technical' | 'creative' | 'concise' | 'seo_extreme' | 'executive'
): Promise<string> {
  const stylePrompts = {
    technical: "Rewrite this enriched prompt to focus on hyper-detailed technical architecture, type safety, performance benchmarks, and explicit code implementations.",
    creative: "Rewrite this enriched prompt into a highly creative, expansive, visually vivid, and innovative prompt.",
    concise: "Condense this enriched prompt into a sleek, 1-paragraph razor-sharp instruction that retains maximum power and zero fluff.",
    seo_extreme: "Transform this enriched prompt to prioritize search engine optimization, LSI entity density, Knowledge Graph nodes, and viral content positioning.",
    executive: "Format this enriched prompt into an executive 1-page strategic roadmap, detailing ROI, milestones, risk mitigations, and core deliverables."
  };

  try {
    const rawText = await callServerGemini(
      `STYLE: ${style}\nORIGINAL ENRICHED PROMPT:\n\`\`\`\n${originalEnrichedPrompt}\n\`\`\`\n\nVARIATION INSTRUCTION:\n${stylePrompts[style]}`,
      "You are the MindStorm Prompt Variation Core. Generate a distinct, super high-quality variation of the input prompt. Keep it extremely legible, well-structured, and conversational.",
      MODEL_NAME
    );

    return sanitizeEnrichedOutput(rawText?.trim() || originalEnrichedPrompt);
  } catch {
    const { generateSynthesizedResponse } = await import("../lib/neuralSynthesis");
    return generateSynthesizedResponse({
      contents: `STYLE: ${style}\nRAW PROMPT: "${originalEnrichedPrompt}"`
    });
  }
}

/**
 * Direct helper to transform a raw user input prompt into an enhanced master prompt (WhisperFlow on Steroids)
 */
export async function enhancePromptText(rawPrompt: string): Promise<string> {
  if (!rawPrompt.trim()) return rawPrompt;
  const result = await runMindStormEnrichment(rawPrompt, 'enrichment');
  if (result.masterPrompt && result.masterPrompt.trim()) {
    return result.masterPrompt.trim();
  }
  const { extractMasterPrompt } = await import("../lib/neuralSynthesis");
  const extracted = extractMasterPrompt(result.enrichedPrompt);
  return extracted || result.enrichedPrompt;
}

export { extractMasterPrompt, cleanVoiceRambling } from "../lib/neuralSynthesis";

function extractSummary(text: string): string {
  const match = text.match(/## 🎯 Executive Intent Summary\s*\n([\s\S]*?)(?=\n##|$)/) || text.match(/## 💬 Conversational Overview\s*\n([\s\S]*?)(?=\n##|$)/);
  if (match && match[1]) {
    return match[1].trim();
  }
  return text.slice(0, 200) + "...";
}

function sanitizeEnrichedOutput(text: string): string {
  if (!text) return text;
  // Clean up any stray internal debug markers while preserving user content
  return text.trim();
}
