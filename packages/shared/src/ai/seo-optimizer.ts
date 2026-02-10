import OpenAI from 'openai';

// Initialize OpenAI client lazily (server-side only)
let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI | null {
    if (!process.env.OPENAI_API_KEY) {
        console.warn('OPENAI_API_KEY is not set. AI features will be disabled.');
        return null;
    }
    if (!openaiClient) {
        openaiClient = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openaiClient;
}

export interface SEOOptimizationResult {
    title: string;
    description: string;
    keywords: {
        primary: string;
        secondary: string[];
        lsi: string[];
    };
    schema: {
        article: object;
        faq?: object;
    };
    suggestions: string[];
    seoScore: number;
    readabilityScore: number;
}

export interface ContentAnalysis {
    topic: string;
    intent: 'informational' | 'transactional' | 'navigational' | 'commercial';
    audienceLevel: 'beginner' | 'intermediate' | 'advanced';
    sentiment: 'positive' | 'neutral' | 'negative';
    wordCount: number;
    readingTime: number;
    topicCluster: string;
}

/**
 * Analyze content and extract key information
 */
export async function analyzeContent(content: string, title: string): Promise<ContentAnalysis> {
    const wordCount = content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200); // Average reading speed

    const prompt = `Analyze this blog content and provide a JSON response with the following structure:
{
  "topic": "main topic of the article",
  "intent": "informational|transactional|navigational|commercial",
  "audienceLevel": "beginner|intermediate|advanced",
  "sentiment": "positive|neutral|negative",
  "topicCluster": "main category this belongs to"
}

Title: ${title}

Content (first 1000 chars): ${content.slice(0, 1000)}

Respond with valid JSON only.`;

    try {
        const openai = getOpenAI();
        if (!openai) {
            return {
                topic: title,
                intent: 'informational',
                audienceLevel: 'intermediate',
                sentiment: 'neutral',
                wordCount,
                readingTime,
                topicCluster: 'general',
            };
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an SEO expert that analyzes content. Always respond with valid JSON only.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 500,
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');

        return {
            topic: result.topic || title,
            intent: result.intent || 'informational',
            audienceLevel: result.audienceLevel || 'intermediate',
            sentiment: result.sentiment || 'neutral',
            wordCount,
            readingTime,
            topicCluster: result.topicCluster || 'general',
        };
    } catch (error) {
        console.error('Content analysis error:', error);
        return {
            topic: title,
            intent: 'informational',
            audienceLevel: 'intermediate',
            sentiment: 'neutral',
            wordCount,
            readingTime,
            topicCluster: 'general',
        };
    }
}

/**
 * Generate SEO-optimized metadata
 */
export async function optimizeSEO(
    content: string,
    title: string,
    category: string
): Promise<SEOOptimizationResult> {
    const prompt = `You are an expert SEO specialist. Optimize this blog post for search engines.

Title: ${title}
Category: ${category}
Content (first 2000 chars): ${content.slice(0, 2000)}

Provide a JSON response with:
{
  "title": "SEO-optimized title (50-60 chars)",
  "description": "Meta description (150-160 chars)",
  "keywords": {
    "primary": "main keyword phrase",
    "secondary": ["keyword1", "keyword2", "keyword3"],
    "lsi": ["related term 1", "related term 2", "related term 3"]
  },
  "suggestions": ["improvement suggestion 1", "improvement suggestion 2"],
  "seoScore": 85,
  "readabilityScore": 80
}

Respond with valid JSON only.`;

    try {
        const openai = getOpenAI();
        if (!openai) {
            return {
                title,
                description: content.slice(0, 160),
                keywords: { primary: '', secondary: [], lsi: [] },
                schema: { article: {} },
                suggestions: ['AI features disabled - OPENAI_API_KEY not set'],
                seoScore: 50,
                readabilityScore: 50,
            };
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an SEO expert. Always respond with valid JSON only.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.4,
            max_tokens: 1000,
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');

        // Generate article schema
        const articleSchema = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: result.title || title,
            description: result.description,
            keywords: result.keywords?.primary,
        };

        return {
            title: result.title || title,
            description: result.description || '',
            keywords: result.keywords || { primary: '', secondary: [], lsi: [] },
            schema: { article: articleSchema },
            suggestions: result.suggestions || [],
            seoScore: result.seoScore || 70,
            readabilityScore: result.readabilityScore || 70,
        };
    } catch (error) {
        console.error('SEO optimization error:', error);
        return {
            title,
            description: content.slice(0, 160),
            keywords: { primary: '', secondary: [], lsi: [] },
            schema: { article: {} },
            suggestions: ['Unable to generate AI suggestions'],
            seoScore: 50,
            readabilityScore: 50,
        };
    }
}

/**
 * Generate FAQ schema from content
 */
export async function generateFAQSchema(content: string): Promise<object | null> {
    const prompt = `Extract frequently asked questions from this content and format as FAQ schema.

Content: ${content.slice(0, 3000)}

If there are Q&A patterns or sections that can be converted to FAQs, return:
{
  "faqs": [
    { "question": "Question 1?", "answer": "Answer 1" },
    { "question": "Question 2?", "answer": "Answer 2" }
  ]
}

If no FAQs can be extracted, return: { "faqs": [] }

Respond with valid JSON only.`;

    try {
        const openai = getOpenAI();
        if (!openai) {
            return null;
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an SEO expert that generates structured data. Always respond with valid JSON only.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 1000,
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');

        if (!result.faqs || result.faqs.length === 0) {
            return null;
        }

        return {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: result.faqs.map((faq: { question: string; answer: string }) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                },
            })),
        };
    } catch (error) {
        console.error('FAQ generation error:', error);
        return null;
    }
}

/**
 * Suggest internal links
 */
export async function suggestInternalLinks(
    content: string,
    existingBlogs: { title: string; slug: string; tags: string[] }[]
): Promise<{ text: string; slug: string; relevance: number }[]> {
    const blogList = existingBlogs.map((b) => `${b.title} (/${b.slug})`).join('\n');

    const prompt = `Given this content and list of existing blog posts, suggest internal links.

Content (first 1500 chars): ${content.slice(0, 1500)}

Existing Blogs:
${blogList}

Return JSON with suggested links:
{
  "links": [
    { "text": "anchor text to use", "slug": "blog-slug", "relevance": 0.9 }
  ]
}

Only suggest highly relevant links. Limit to 3-5 suggestions. Respond with valid JSON only.`;

    try {
        const openai = getOpenAI();
        if (!openai) {
            return [];
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: 'You are an SEO expert. Always respond with valid JSON only.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 500,
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');
        return result.links || [];
    } catch (error) {
        console.error('Internal link suggestion error:', error);
        return [];
    }
}

/**
 * Calculate comprehensive SEO score
 */
export function calculateSEOScore(
    blog: {
        title: string;
        content: string;
        seo: {
            title?: string;
            description?: string;
            keywords?: string[];
        };
        tags: string[];
    }
): number {
    let score = 0;
    const maxScore = 100;

    // Title checks (20 points)
    if (blog.title.length >= 30 && blog.title.length <= 60) score += 10;
    else if (blog.title.length > 0) score += 5;

    if (blog.seo.title && blog.seo.title.length >= 50 && blog.seo.title.length <= 60) score += 10;
    else if (blog.seo.title) score += 5;

    // Description checks (20 points)
    if (blog.seo.description && blog.seo.description.length >= 150 && blog.seo.description.length <= 160) {
        score += 20;
    } else if (blog.seo.description && blog.seo.description.length >= 100) {
        score += 10;
    }

    // Content checks (30 points)
    const wordCount = blog.content.split(/\s+/).length;
    if (wordCount >= 1500) score += 15;
    else if (wordCount >= 800) score += 10;
    else if (wordCount >= 300) score += 5;

    const hasHeadings = /<h[23]>/i.test(blog.content);
    if (hasHeadings) score += 10;

    const hasImages = /<img/i.test(blog.content);
    if (hasImages) score += 5;

    // Keywords (15 points)
    if (blog.seo.keywords && blog.seo.keywords.length >= 3) score += 15;
    else if (blog.seo.keywords && blog.seo.keywords.length >= 1) score += 8;

    // Tags (15 points)
    if (blog.tags.length >= 3 && blog.tags.length <= 8) score += 15;
    else if (blog.tags.length >= 1) score += 8;

    return Math.min(maxScore, score);
}
