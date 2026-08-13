import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware - allow large JSON payloads for base64 image data
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy/Safe Gemini Client Initialization
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Helper to clean base64
function extractBase64Data(rawString: string): { mimeType: string; base64Data: string } {
  if (rawString.startsWith("data:")) {
    const match = rawString.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (match) {
      return { mimeType: match[1], base64Data: match[2] };
    }
  }
  return { mimeType: "image/jpeg", base64Data: rawString };
}

/**
 * 1. ANALYZE FACE & TEMPORAL BIOMETRICS
 * Uses gemini-3.1-pro-preview for deep multimodal analysis of facial features,
 * expression, era suitability, and generates a humorous Time-Traveler Dossier.
 */
app.post("/api/analyze-face", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg" } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 payload" });
    }

    const { mimeType: cleanMime, base64Data } = extractBase64Data(imageBase64);
    const ai = getGeminiClient();

    const prompt = `You are the Head Biometric Officer at Chronos Temporal Labs. Analyze the face in this user photo to assess their temporal compatibility for time-travel.
Examine their facial features, expression, lighting, hairstyle, and vibe.
Provide an insightful, entertaining, and highly structured temporal profile.

Return pure JSON conforming to this schema:
{
  "detectedExpression": "Short vivid description of expression (e.g. 'Warm charismatic smile', 'Stoic renaissance gaze')",
  "estimatedEraVibe": "The historical era that best matches their natural appearance (e.g. '1920s Jazz Age Singer', 'Renaissance Scholar')",
  "biometricNotes": ["List 3-4 key facial anchors to preserve during time-travel (e.g. 'Distinctive almond eyes', 'Warm smile lines', 'High cheekbones', 'Wavy dark hair')"],
  "humorousChrononautRank": "Humorous time-travel rank (e.g. 'Senior Quantum Nomad, Class III', 'Temporal Navigator First Class')",
  "passportNotes": "A witty 2-sentence security clearance note about why their face fits into the space-time continuum.",
  "temporalAnomalyWarning": "A funny time-paradox warning (e.g. 'Caution: Keep away from grandfather clocks in Victorian London to avoid resonance feedback')",
  "bestEraMatches": [
    {
      "eraId": "id matching one of: ancient-egypt, renaissance-florence, roaring-1920s, victorian-london, feudal-japan, wild-west, apollo-1969, medieval-camelot, ancient-rome, synthwave-1980s, belle-epoque, cyberpunk-2099, viking-age, pirate-caribbean",
      "eraName": "Display name of era",
      "matchPercentage": 98,
      "reason": "Why their features fit this era so well",
      "suggestedRole": "Ideal historical persona/title"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: cleanMime,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text || "{}";
    let analysisData;
    try {
      analysisData = JSON.parse(rawText);
    } catch {
      // fallback if JSON parsing had wrapper markers
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      analysisData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    }

    return res.json({ success: true, analysis: analysisData });
  } catch (error: any) {
    console.error("Error in /api/analyze-face:", error);
    return res.status(500).json({
      error: error.message || "Failed to analyze facial features",
    });
  }
});

/**
 * 2. TIME-TRAVEL FACE INSERTION & HISTORICAL SCENE GENERATION
 * Uses gemini-3.1-flash-image-preview to insert the user's face into the historical scene.
 */
app.post("/api/time-travel", async (req, res) => {
  try {
    const {
      imageBase64,
      eraName,
      eraPrompt,
      roleTitle,
      customNotes = "",
      stylePreset = "Photorealistic Period Portrait",
      aspectRatio = "1:1",
    } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 input photo" });
    }

    const { mimeType: cleanMime, base64Data } = extractBase64Data(imageBase64);
    const ai = getGeminiClient();

    const fullInstruction = `You are an expert time-travel portrait artist and face-replacement specialist.
Take the person in the provided input photo and seamlessly place their exact face, facial structure, eyes, nose, mouth, skin tone, and expression into this authentic historical scene:
- Historical Era: ${eraName || "Historical Portrait"}
- Character Role: ${roleTitle || "Historical Figure"}
- Scene Description: ${eraPrompt}
${customNotes ? `- Custom Details/Accessories: ${customNotes}` : ""}
- Visual Style: ${stylePreset}, authentic period lighting, high-fidelity texture, museum-quality composition, realistic historical garments and hair styling fitting the era.

CRITICAL INSTRUCTIONS:
1. The person in the output portrait MUST have the identical recognizable face, facial features, and expression of the person in the input photo.
2. Seamlessly blend the skin tone, neck, and lighting so it looks like a natural photograph or masterpiece painting taken directly in that time period.
3. Dress them in authentic, period-accurate garments, headwear, and jewelry fitting the setting.
4. Render the rich historical background environment in high photographic fidelity.`;

    let generatedImageUrl = "";
    let responseText = "";

    // Try primary model gemini-3.1-flash-image-preview
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-image-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: base64Data,
              },
            },
            { text: fullInstruction },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
          },
        },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const outMime = part.inlineData.mimeType || "image/png";
            generatedImageUrl = `data:${outMime};base64,${part.inlineData.data}`;
            break;
          } else if (part.text) {
            responseText += part.text;
          }
        }
      }
    } catch (primaryErr: any) {
      console.warn("Primary image model failed, trying fallback gemini-3.1-flash-image:", primaryErr.message);
      // Fallback attempt with gemini-3.1-flash-image
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-image",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: base64Data,
              },
            },
            { text: fullInstruction },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
          },
        },
      });

      if (fallbackResponse.candidates?.[0]?.content?.parts) {
        for (const part of fallbackResponse.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const outMime = part.inlineData.mimeType || "image/png";
            generatedImageUrl = `data:${outMime};base64,${part.inlineData.data}`;
            break;
          }
        }
      }
    }

    if (!generatedImageUrl) {
      throw new Error("No image was returned by the AI model. Please try again with a different prompt or image.");
    }

    return res.json({
      success: true,
      imageUrl: generatedImageUrl,
      notes: responseText,
    });
  } catch (error: any) {
    console.error("Error in /api/time-travel:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate time-travel portrait",
    });
  }
});

/**
 * 3. EDIT EXISTING TIME-TRAVEL PORTRAIT (In-painting / Modification / Prompt Tweaking)
 * Uses gemini-3.1-flash-image-preview to edit the generated historical photo based on user text prompt.
 */
app.post("/api/edit-time-travel", async (req, res) => {
  try {
    const { currentImageBase64, editPrompt, originalFaceBase64 } = req.body;
    if (!currentImageBase64 || !editPrompt) {
      return res.status(400).json({ error: "Missing current image or edit prompt" });
    }

    const { mimeType: cleanMime, base64Data } = extractBase64Data(currentImageBase64);
    const ai = getGeminiClient();

    const parts: any[] = [
      {
        inlineData: {
          mimeType: cleanMime,
          data: base64Data,
        },
      },
    ];

    if (originalFaceBase64) {
      const { mimeType: origMime, base64Data: origData } = extractBase64Data(originalFaceBase64);
      parts.push({
        inlineData: {
          mimeType: origMime,
          data: origData,
        },
      });
    }

    parts.push({
      text: `Edit the provided historical portrait according to these exact instructions: "${editPrompt}".
Maintain the character's facial likeness, authentic historical styling, and consistent lighting while seamlessly applying the requested edits.`,
    });

    let generatedImageUrl = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-image-preview",
        contents: { parts },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const outMime = part.inlineData.mimeType || "image/png";
            generatedImageUrl = `data:${outMime};base64,${part.inlineData.data}`;
            break;
          }
        }
      }
    } catch (e: any) {
      console.warn("Edit fallback to gemini-3.1-flash-image:", e.message);
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-image",
        contents: { parts },
      });

      if (fallbackResponse.candidates?.[0]?.content?.parts) {
        for (const part of fallbackResponse.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            const outMime = part.inlineData.mimeType || "image/png";
            generatedImageUrl = `data:${outMime};base64,${part.inlineData.data}`;
            break;
          }
        }
      }
    }

    if (!generatedImageUrl) {
      throw new Error("Could not apply edits to the image. Please try again with different wording.");
    }

    return res.json({ success: true, imageUrl: generatedImageUrl });
  } catch (error: any) {
    console.error("Error in /api/edit-time-travel:", error);
    return res.status(500).json({
      error: error.message || "Failed to edit time-travel portrait",
    });
  }
});

/**
 * 4. CUSTOM ERA CONJURER
 * Helps user flesh out historical accuracy, outfit details, and background setting for any custom year or place.
 */
app.post("/api/custom-era-details", async (req, res) => {
  try {
    const { userCustomInput } = req.body;
    if (!userCustomInput) {
      return res.status(400).json({ error: "Missing custom era description" });
    }

    const ai = getGeminiClient();
    const prompt = `The user wants to travel in time to: "${userCustomInput}".
Create a detailed, evocative visual scene description, historically accurate costume details, and a fun historical fact for this time-travel scenario.

Return pure JSON:
{
  "eraName": "Title for this custom era",
  "period": "Exact year or era tag (e.g. '1912 CE')",
  "location": "Geographical location",
  "suggestedRole": "Best persona for the traveler",
  "scenePrompt": "Detailed visual scene prompt describing the environment, architectural background, lighting, and ambient artifacts",
  "costumeDetails": "Specific garments, hats, jewelry, and textures to wear",
  "historicalFact": "An interesting, genuine historical fact about this specific moment in time"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, details: parsed });
  } catch (error: any) {
    console.error("Error in /api/custom-era-details:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate custom era details",
    });
  }
});

// Setup Vite middleware or static serving
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚡ Chronos Time-Travel Booth Server listening on port ${PORT}`);
  });
}

start();
