import OpenAI from 'openai';
import Product from '../models/Product.js';

const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: process.env.BASE_URL || undefined,
});

// @desc    Generate product description
// @route   POST /api/ai/generate-description
// @access  Private/Admin
export const generateDescription = async (req, res, next) => {
    try {
        const { productName, category, keyFeatures } = req.body;

        const systemPrompt = `You are an elite product marketing specialized in high-end e-commerce like Flipkart, Amazon Business, and Apple. 
        Your task is to generate a comprehensive 'Product Production Matrix' for a product named "${productName}" in the category "${category}".
        
        Key Features to highlight: ${keyFeatures}
        
        Return exactly this JSON structure and nothing else:
        {
            "description": "A compelling, high-conversion product description (100-150 words).",
            "shortSummary": "A punchy, mobile-optimized two-sentence summary.",
            "seoTitle": "A SEO-optimized title for search engines.",
            "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
        }`;

        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a professional JSON-only output agent. Never provide preamble or explanation."
                },
                {
                    role: "user",
                    content: systemPrompt,
                },
            ],
            model: process.env.OPENAI_MODEL || "llama3-8b-8192",
            response_format: { type: "json_object" }
        });

        const matrix = JSON.parse(completion.choices[0]?.message?.content || "{}");

        res.json(matrix);
    } catch (error) {
        console.error('AI Description Generation Error:', error);
        next(error);
    }
};

// @desc    Chatbot response for users
// @route   POST /api/ai/chat
// @access  Public
export const handleChatbotQuery = async (req, res, next) => {
    try {
        const { message } = req.body;

        const prompt = `You are an AI shopping assistant for "Kartiko", a premium e-commerce store. Answer the following customer query concisely and politely. Customer: "${message}"`;

        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a helpful and professional customer support assistant for Kartiko, an online premium lifestyle store.",
                },
                {
                    role: "user",
                    content: message,
                },
            ],
            model: process.env.OPENAI_MODEL || "llama3-8b-8192",
        });

        const text = completion.choices[0]?.message?.content || "I'm sorry, I'm having trouble connecting to my brain right now.";

        res.json({ reply: text });
    } catch (error) {
        console.error('AI Chatbot Error:', error);
        next(error);
    }
};

// @desc    Get AI recommendations for related products
// @route   GET /api/ai/recommend/:id
// @access  Public
export const recommendProducts = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        // Generate keywords for similar products
        const prompt = `Based on the product "${product.name}" in category "${product.category?.name || product.category}" with description "${product.description}", provide a single line comma-separated list of 3 highly relevant single-word search terms to find related products. Do not include the exact product name. Only provide the 3 words.`;
        
        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
            model: process.env.OPENAI_MODEL || "llama3-8b-8192",
        });

        const keywordsText = completion.choices[0]?.message?.content || "";
        const keywords = keywordsText.split(',').map(k => k.trim().toLowerCase());

        // Find products matching derived keywords
        const regexes = keywords.map(kw => new RegExp(kw, 'i'));
        const related = await Product.find({
            _id: { $ne: product._id },
            $or: [
                { name: { $in: regexes } },
                { description: { $in: regexes } },
                { tags: { $in: regexes } }
            ]
        }).limit(4);

        // Fallback to category if AI yields nothing
        if (related.length === 0) {
            const fallback = await Product.find({
                _id: { $ne: product._id },
                category: product.category
            }).limit(4);
            return res.json(fallback);
        }

        res.json(related);
    } catch (error) {
        console.error('AI Recommendation Error:', error);
        next(error);
    }
};

// @desc    Generate ad copy
// @route   POST /api/ai/generate-ad
// @access  Private/Admin
export const generateAdCopy = async (req, res, next) => {
    try {
        const { context } = req.body;

        const systemPrompt = `You are an elite marketing copywriter for "Kartiko", a premium luxury e-commerce platform.
        Based on the follow context: "${context}", generate a compelling, short "Ad Campaign Title" (max 6 words) and a logical "Target URL" (e.g. /shop?category=electronics).
        
        Return exactly this JSON structure and nothing else:
        {
            "title": "A punchy, premium Ad campaign title",
            "linkUrl": "/shop?category=example"
        }`;

        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a professional JSON-only output agent. Never provide preamble or explanation."
                },
                {
                    role: "user",
                    content: systemPrompt,
                },
            ],
            model: process.env.OPENAI_MODEL || "llama3-8b-8192",
            response_format: { type: "json_object" }
        });

        const data = JSON.parse(completion.choices[0]?.message?.content || "{}");
        res.json(data);
    } catch (error) {
        console.error('AI Ad Generation Error:', error);
        next(error);
    }
};

// @desc    Generate notification copy
// @route   POST /api/ai/generate-notification
// @access  Private/Admin
export const generateNotificationCopy = async (req, res, next) => {
    try {
        const { intent } = req.body;

        const systemPrompt = `You are the lead communications director for "Kartiko", a premium luxury e-commerce platform.
        Based on the following intent from the administrator: "${intent}"
        
        Generate a highly professional, brief notification designed to be sent to all users.
        Determine the optimal signal type which must be EXACTLY ONE OF: "info", "promo", "alert".

        Return exactly this JSON structure and nothing else:
        {
            "title": "A short, engaging title (Max 5 words)",
            "message": "A clear, concise payload message (1-2 sentences)",
            "type": "info" // Must be info, promo, or alert
        }`;

        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a professional JSON-only output agent. Never provide preamble or explanation."
                },
                {
                    role: "user",
                    content: systemPrompt,
                },
            ],
            model: process.env.OPENAI_MODEL || "llama3-8b-8192",
            response_format: { type: "json_object" }
        });

        const data = JSON.parse(completion.choices[0]?.message?.content || "{}");
        if (!['info','promo','alert'].includes(data.type)) data.type = 'info'; // Fallback
        res.json(data);
    } catch (error) {
        console.error('AI Notification Generation Error:', error);
        next(error);
    }
};
