import { GoogleGenAI } from "@google/genai";

export const generateCaption = async (req, res) => {
    try {
        console.log("Caption Generation Request", req.body);

        const {
            prompt,
            style = "casual",
            tone = "neutral",
            length = "short",
            keywords = [],
            emojiCount = 0,
            hashtags = false,
            platform = "general"
        } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not set in environment variables");
        }

        // Initialize AI
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        // Create optimized prompt based on parameters
        const systemPrompt = createCaptionPrompt(prompt, {
            style, tone, length, keywords, emojiCount, hashtags, platform
        });

        // Generate content
        const response = await ai.models.generateContent({
            // model: "gemini-2.0-flash-exp", // Good for creative tasks
            // gemini-2.5-flash
            model: "gemini-2.5-flash", // Stable version
            // model: "gemini-2.0-flash", // Stable version
            contents: [{
                role: 'user',
                parts: [{ text: systemPrompt }]
            }],
            generationConfig: {
                temperature: getTemperatureForStyle(style),
                maxOutputTokens: getMaxTokensForLength(length),
                topP: 0.8,
                topK: 40
            }
        });

        const caption = response.text;
        console.log("Generated Caption:", caption);
        console.log("Token Usage Details:", JSON.stringify(response.usageMetadata, null, 2));

        return res.status(200).json({
            success: true,
            data: {
                caption,
                parameters: { style, tone, length, platform },
                formattedCaption: formatCaption(caption, hashtags, platform)
            }
        });

    } catch (error) {
        console.log("Caption Generation Error", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to generate caption",
            error: process.env.NODE_ENV === "development" ? error.stack : undefined
        });
    }
};

// Helper function to create optimized prompts
export function createCaptionPrompt(basePrompt, options) {
    const {
        style,
        tone,
        length,
        keywords = [],
        emojiCount = 0,
        platform = "general"
    } = options;

    const styleMap = {
        "casual": "Write in a conversational, friendly tone like you're talking to a friend.",
        "professional": "Use formal, polished language suitable for business or LinkedIn.",
        "witty": "Be clever, humorous, and creative with wordplay.",
        "inspirational": "Create motivational and uplifting content.",
        "storytelling": "Tell a short story or anecdote related to the topic.",
        "question": "Frame the caption as an engaging question.",
        "list": "Create a list-style caption (like '5 reasons why...')."
    };

    const toneMap = {
        "neutral": "Maintain a balanced, objective tone.",
        "enthusiastic": "Be excited and energetic!",
        "calm": "Use soothing, peaceful language.",
        "authoritative": "Sound confident and knowledgeable.",
        "playful": "Be fun and lighthearted."
    };

    const lengthMap = {
        "short": "Keep it very concise (under 10 words).",
        "medium": "Make it detailed but not too long (2-3 sentences).",
        "long": "Create a comprehensive caption (3-5 sentences)."
    };

    const platformMap = {
        "instagram": "Optimize for Instagram captions. Include relevant hashtags at the end.",
        "twitter": "Keep it tweet-length (under 280 characters).",
        "linkedin": "Professional tone, focus on value and insights.",
        "facebook": "Conversational, engaging for all audiences.",
        "tiktok": "Trendy, use current slang and trends.",
        "pinterest": "Descriptive, keyword-rich for discovery."
    };

    const emojiInstruction = emojiCount > 0
        ? `Use ${emojiCount} relevant emojis strategically in the caption.`
        : "Don't use any emojis.";

    const keywordInstruction = keywords.length > 0
        ? `Incorporate these keywords naturally: ${keywords.join(", ")}.`
        : "";

    return `
            You are an expert social media copywriter. Generate a compelling caption based on the following requirements:

            CONTEXT: ${basePrompt}

            STYLE: ${styleMap[style] || styleMap.casual}
            TONE: ${toneMap[tone] || toneMap.neutral}
            LENGTH: ${lengthMap[length] || lengthMap.medium}
            PLATFORM: ${platformMap[platform] || ""}
            ${emojiInstruction}
            ${keywordInstruction}

            SPECIAL INSTRUCTIONS:
            1. Make it engaging and scroll-stopping
            2. Avoid clichés and generic phrases
            3. Include a clear call-to-action if appropriate
            4. Optimize for ${platform} audience
            5. Be authentic and relatable

            Generate ONLY the caption text, no explanations or labels.
        `;
}

// Helper functions for generation config
function getTemperatureForStyle(style) {
    const tempMap = {
        "casual": 0.7,
        "professional": 0.3,
        "witty": 0.9,
        "inspirational": 0.8,
        "storytelling": 0.85,
        "question": 0.6,
        "list": 0.5
    };
    return tempMap[style] || 0.7;
}

function getMaxTokensForLength(length) {
    const tokenMap = {
        "short": 100,
        "medium": 200,
        "long": 400
    };
    return tokenMap[length] || 200;
}

// Format caption with hashtags if needed
function formatCaption(caption, hashtags, platform) {
    let formatted = caption.trim();

    if (hashtags && platform === "instagram") {
        const hashtagSuggestions = generateHashtags(caption);
        formatted += `\n\n${hashtagSuggestions}`;
    }

    if (platform === "twitter") {
        // Ensure it fits Twitter limits
        if (formatted.length > 280) {
            formatted = formatted.substring(0, 277) + "...";
        }
    }

    return formatted;
}

// Generate relevant hashtags
function generateHashtags(caption) {
    // Extract potential keywords from caption
    const words = caption.toLowerCase().match(/\b(\w+)\b/g) || [];
    const commonWords = new Set(['the', 'and', 'for', 'you', 'your', 'this', 'that', 'with', 'have', 'from']);

    const keywords = words
        .filter(word => word.length > 3 && !commonWords.has(word))
        .slice(0, 5);

    const hashtags = keywords.map(word => `#${word.replace(/[^a-z0-9]/g, '')}`);

    return hashtags.join(' ');
}

// Alternative: Specific caption types
export const generateSpecificCaption = async (req, res) => {
    try {
        const { type, subject, details } = req.body;

        const prompts = {
            "product": `Create an exciting caption for promoting ${subject}. Highlight its benefits: ${details}. Include a call-to-action.`,
            "event": `Announce an event: ${subject}. Details: ${details}. Make it urgent and exciting.`,
            "quote": `Turn this into an inspirational quote post: "${subject}". Add a brief reflection.`,
            "achievement": `Celebrate this achievement: ${subject}. ${details}. Be proud but humble.`,
            "question": `Ask an engaging question about: ${subject}. Encourage comments.`,
            "tip": `Share a useful tip about: ${subject}. Make it actionable: ${details}.`
        };

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: [{
                role: 'user',
                parts: [{
                    text: prompts[type] || `Create a caption about: ${subject}. Details: ${details}.`
                }]
            }]
        });

        return res.status(200).json({
            success: true,
            type,
            caption: response.text
        });

    } catch (error) {
        console.error("Specific caption error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


