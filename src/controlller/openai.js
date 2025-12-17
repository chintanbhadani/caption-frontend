import { logger } from '../helper/logger.js';
import { OPENROUTER_API_URL } from '../utils/constants.js';

export const generateOpenRouterCaption = async (req, res) => {
    try {
        console.log("=== OpenRouter Caption Generation ===");

        const {
            prompt,
            style = "casual",
            tone = "neutral",
            length = "short",
            model = "openai/gpt-4o-mini",
            temperature = 0.7,
            maxTokens = 250,
            stream = false,
            keywords = [],
            platform = "instagram",
            includeHashtags = true,
            emojiCount = 0
        } = req.body;

        const imageDataUrl = req.image;

        if (!process.env.OPENROUTER_API_KEY) {
            throw new Error("OPENROUTER_API_KEY is not set in environment variables");
        }

        // if (!imageDataUrl) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Image is required for caption generation"
        //     });
        // }

        // if (!imageDataUrl.startsWith('data:image/')) {
        //     throw new Error("Image must be base64 data URL starting with 'data:image/'");
        // }

        const userInstructions = createUserPrompt(
            imageDataUrl ? `Generate caption for this image' + ${prompt}` : prompt,
            style,
            tone,
            length,
            platform,
            keywords,
            includeHashtags,
            emojiCount
        );
        console.log("User instructions created");

        const requestBody = {
            model: model,
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: userInstructions
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: imageDataUrl
                            }
                        }
                    ]
                }
            ],
            temperature: temperature,
            max_tokens: maxTokens
        };

        console.log("Request body prepared");
        // console.log("Content :", requestBody.messages[0]);
        // logger.info("Content :", JSON.stringify(requestBody.messages[0]));
        // console.log("Content items:", requestBody.messages[0].content.length);

        const response = await fetch(OPENROUTER_API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": process.env.YOUR_SITE_URL || "https://your-app.com",
                "X-Title": process.env.YOUR_SITE_NAME || "Your App Name"
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("OpenRouter API Error:", JSON.stringify(errorData, null, 2));
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const completion = await response.json();
        const caption = completion.choices[0].message.content;

        console.log("✅ Caption generated successfully!");

        return res.status(200).json({
            success: true,
            data: {
                caption: caption,
                formattedCaption: caption,
                model: completion.model,
                id: completion.id
            }
        });

    } catch (error) {
        logger.error("❌ OpenRouter Error:", error);

        let statusCode = 500;
        let errorMessage = error.message;

        if (error.message?.includes("API key")) {
            statusCode = 401;
            errorMessage = "Invalid or missing API key";
        } else if (error.message?.includes("quota")) {
            statusCode = 429;
            errorMessage = "Rate limit exceeded";
        } else if (error.message?.includes("validation")) {
            statusCode = 400;
            errorMessage = "Message format error. Check image format.";
        }

        return res.status(statusCode).json({
            success: false,
            message: errorMessage,
            details: process.env.NODE_ENV === "development" ? error.stack : undefined
        });
    }
};

function createUserPrompt(basePrompt, style, tone, length, platform, keywords, includeHashtags, emojiCount) {
    const styleMap = {
        "casual": "conversational, friendly",
        "professional": "formal, polished",
        "witty": "clever, humorous",
        "inspirational": "motivational, uplifting",
        "storytelling": "narrative, anecdotal"
    };

    const platformMap = {
        "instagram": "Instagram",
        "twitter": "Twitter (under 280 chars)",
        "linkedin": "LinkedIn (professional)",
        "tiktok": "TikTok (trendy, engaging)"
    };

    const lengthMap = {
        "short": "under 10 words",
        "medium": "2-3 sentences",
        "long": "3-5 sentences"
    };

    const keywordInstruction = keywords.length > 0
        ? `Use these keywords: ${keywords.join(", ")}. `
        : "";

    const hashtagInstruction = includeHashtags
        ? "Include relevant hashtags at the end."
        : "";

    return `You are an expert social media copywriter. Create a social media caption for this ${platformMap[platform] || "platform"}.

            Context: ${basePrompt}
            Style: ${styleMap[style] || styleMap.casual}
            Tone: ${tone}
            Length: ${lengthMap[length] || lengthMap.medium}
            ${keywordInstruction}${hashtagInstruction}
            Emoji Count: ${emojiCount}

            Requirements:
            1. Engaging and scroll-stopping
            2. No clichés or generic phrases
            3. Clear call-to-action if appropriate
            4. Authentic and relatable

            Only output the caption text.`;
}

function formatCaptionForPlatform(caption, platform, includeHashtags) {
    let formatted = caption.trim();

    if (includeHashtags && platform === "instagram") {
        const words = caption.toLowerCase().match(/\b\w{4,}\b/g) || [];
        const hashtags = words.slice(0, 5).map(word => `#${word}`);
        if (hashtags.length > 0) {
            formatted += `\n\n${hashtags.join(' ')}`;
        }
    }

    if (platform === "twitter" && formatted.length > 280) {
        formatted = formatted.substring(0, 277) + "...";
    }

    return formatted;
}

function getTemperatureForStyle(style) {
    const tempMap = {
        "casual": 0.7,
        "professional": 0.3,
        "witty": 0.9,
        "inspirational": 0.8,
        "storytelling": 0.85
    };
    return tempMap[style] || 0.7;
}

function getMaxTokensForLength(length) {
    const tokenMap = {
        "short": 100,
        "medium": 250,
        "long": 500
    };
    return tokenMap[length] || 250;
}

function generateRelevantHashtags(caption, platform) {
    // Simple hashtag extraction - you can enhance this
    const words = caption.toLowerCase().match(/\b(\w{4,})\b/g) || [];
    const stopWords = new Set(['this', 'that', 'with', 'have', 'from', 'your', 'they']);

    const keywords = words
        .filter(word => !stopWords.has(word))
        .slice(0, 5);

    const platformTags = {
        "instagram": keywords.map(word => `#${word}`),
        "twitter": keywords.slice(0, 3).map(word => `#${word}`),
        "linkedin": keywords.slice(0, 2).map(word => `#${word}`)
    };

    const tags = platformTags[platform] || keywords.map(word => `#${word}`);
    return tags.join(' ');
}

// Additional utility endpoint for batch processing
export const generateMultipleCaptions = async (req, res) => {
    try {
        const { prompt, count = 3, variations = [] } = req.body;

        const messages = [
            {
                role: "system",
                content: `Generate ${count} different caption variations for the given prompt. Make each variation unique in approach, tone, or structure.`
            },
            {
                role: "user",
                content: `Prompt: ${prompt}\n\nVariations needed: ${count}\nSpecific variations requested: ${variations.join(', ')}`
            }
        ];

        const completion = await openRouter.chat.send({
            model: "openai/gpt-4o-mini",
            messages: messages,
            temperature: 0.8,
            max_tokens: 800
        });

        // Parse the response to separate variations
        const generatedText = completion.choices[0].message.content;
        const captions = generatedText.split(/\d+[\.\)]/).filter(c => c.trim().length > 0);

        return res.status(200).json({
            success: true,
            data: {
                captions: captions.map(c => c.trim()),
                count: captions.length,
                model: completion.model
            }
        });

    } catch (error) {
        console.error("Batch caption generation error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate multiple captions"
        });
    }
};

export const getGenerationStats = async (req, res) => {
    try {
        const { generationId } = req.params;

        return res.status(200).json({
            success: true,
            data: {
                id: generationId,
                note: "Implement actual OpenRouter generation stats API call here",
                endpoint: "GET /api/v1/generation/{id}",
                documentation: "https://openrouter.ai/docs/api/reference/overview#querying-cost-and-stats"
            }
        });

    } catch (error) {
        console.error("Generation stats error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve generation stats"
        });
    }
};