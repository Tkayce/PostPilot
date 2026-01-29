// @ts-ignore
import Constants from 'expo-constants';
// Import environment variables using the babel-dotenv module name
// @ts-ignore
import { OPENAI_API_KEY as ENV_OPENAI_API_KEY } from '@env';

// Get OpenAI API key with improved production build support
const getOpenAIKey = () => {
  // Try multiple ways to access the API key for different build types
  let key = null;
  
  // Method 1: Environment variables from @env (preferred for React Native)
  if (ENV_OPENAI_API_KEY) {
    key = ENV_OPENAI_API_KEY;
  }
  
  // Method 2: Environment variables (Node.js style - fallback)
  if (!key) {
    try {
      // @ts-ignore - React Native dotenv support
      if (typeof process !== 'undefined' && process.env && process.env.OPENAI_API_KEY) {
        key = process.env.OPENAI_API_KEY;
      }
    } catch (e) {
      // Continue to other methods
    }
  }
  
  // Method 3: Constants from expo config (various build types)
  if (!key) {
    key = Constants.expoConfig?.extra?.OPENAI_API_KEY || 
          (Constants as any).manifest?.extra?.OPENAI_API_KEY ||
          (Constants as any)?.extra?.OPENAI_API_KEY ||
          // For EAS builds
          (Constants.manifest2 as any)?.extra?.expoClient?.extra?.OPENAI_API_KEY ||
          (Constants.manifest2 as any)?.extra?.OPENAI_API_KEY;
  }
  
  // Method 4: Check if it's available in the Constants object at root level
  if (!key && (Constants as any).OPENAI_API_KEY) {
    key = (Constants as any).OPENAI_API_KEY;
  }
  
  return key;
};

const OPENAI_API_KEY = getOpenAIKey();

export async function generateContent(prompt: string, platform: string, type: string, audience?: string, tone?: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error('Content generation is currently unavailable. Please try again later.');
  }

  // Platform-specific guidelines
  const platformGuidelines = {
    'YouTube': `
      YouTube-specific optimizations:
      - For captions: Create compelling video descriptions with timestamps, SEO keywords, and clear CTAs to like, subscribe, and comment
      - For hashtags: Use YouTube-specific hashtags (#YouTube, #Subscribe, plus content-relevant tags)
      - For post ideas: Focus on video content concepts, thumbnail ideas, series potential, and audience retention strategies
      - Consider YouTube's algorithm preferences: watch time, click-through rates, and audience retention`,
    'WhatsApp': `
      WhatsApp-specific optimizations:
      - For captions: Create personal, conversational messages suitable for status updates or group sharing
      - Keep content concise and engaging for mobile viewing
      - For hashtags: Minimal hashtag usage, focus on emoji and clear messaging
      - For post ideas: Consider status updates, story chains, and shareable content formats
      - Focus on personal connection and direct communication style`,
    'Instagram': `
      Instagram-specific optimizations:
      - Visual-first content with strong aesthetic appeal
      - Strategic use of Instagram features (Stories, Reels, IGTV)
      - Hashtag strategy with mix of popular and niche tags`,
    'TikTok': `
      TikTok-specific optimizations:
      - Trend-aware content with viral potential
      - Short-form video concepts with hooks in first 3 seconds
      - Sound and music integration strategies`,
    'LinkedIn': `
      LinkedIn-specific optimizations:
      - Professional tone with industry insights
      - Thought leadership and networking focus
      - B2B oriented content strategies`,
  };

  const platformGuide = platformGuidelines[platform as keyof typeof platformGuidelines] || '';

  // Deep, advanced prompt for OpenAI
  const systemPrompt = `You are an elite social media strategist and copywriter with 10+ years of experience. Your job is to generate comprehensive, detailed, and highly creative ${type} for ${platform ? platform : 'any platform'}.

User prompt: ${prompt}
${audience ? `Target audience: ${audience}` : ''}
${tone ? `Tone: ${tone}` : ''}

${platformGuide}

Instructions:
- Generate EXTENSIVE, DETAILED, and COMPREHENSIVE content for the selected category (${type}).
- For captions: Create a full-length caption with strong opening hooks, detailed storytelling, multiple emotional triggers, strategic emoji placement, clear calls-to-action, engagement questions, and platform-specific optimization. Include 3-5 sentences minimum with rich context and personality.
- For hashtags: Provide 20-30 strategically selected hashtags mixing trending, niche, and evergreen tags. Include a brief explanation of the hashtag strategy and why these specific tags work together.
- For post ideas: Develop a complete post concept with detailed description of visuals, step-by-step execution plan, engagement strategy, optimal posting times, content variations, and potential collaboration opportunities. Include format suggestions, caption ideas, and measurement metrics.
- For image prompts: Create vivid, detailed visual descriptions with specific lighting, composition, colors, mood, style, props, settings, and artistic direction. Make it so detailed that anyone could recreate the exact vision.
- Adapt extensively to the platform's algorithm preferences, audience behavior patterns, and current best practices.
- Reference current trends, viral content patterns, pop culture moments, and platform-specific features.
- Ensure content is highly original, authentic, engaging, and optimized for maximum reach and engagement.
- BE COMPREHENSIVE AND DETAILED - aim for rich, thorough content that provides maximum value.

Think deeply, strategically, and creatively. Generate the most detailed and comprehensive ${type} possible while maintaining quality and relevance.`;

  try {
    const requestBody = {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
      ],
      max_tokens: 200,
    };
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify(requestBody),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Failed to generate content. Please try again.`);
    }
    
    const data = await response.json();
    const result = data.choices?.[0]?.message?.content || '';
    
    if (!result || result.trim() === '') {
      throw new Error('No content generated. Please try a different prompt.');
    }
    
    return result.trim();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('network') || error.message.includes('fetch')) {
        throw new Error('Network error: Please check your internet connection and try again.');
      }
      throw error;
    }
    throw new Error('Failed to generate content: An unknown error occurred.');
  }
}

export async function generateTrendingTopics(): Promise<string[]> {
  const prompt = `List 10 general trending topics worldwide right now. Respond with only the topic names, no explanations, no platform-specific references.`;
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.8,
      }),
    });
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    // Split into topics (handle numbered or bulleted lists)
    interface TrendingTopicsResponse {
      choices?: {
        message?: {
          content?: string;
        };
      }[];
    }

    return text.split(/\n|\r/).map((t: string) => t.replace(/^\d+\.|^•\s*/, '').trim()).filter(Boolean);
  } catch (e) {
    return ['Error fetching trending topics.'];
  }
}

export async function generateTags(topic: string, platform: string, contentType: string, tone?: string, numTags: number = 15): Promise<string[]> {
  if (!OPENAI_API_KEY) {
    throw new Error('Tag generation is currently unavailable. Please try again later.');
  }

  // Platform-specific tag guidelines
  const platformTagGuidelines = {
    'YouTube': `
      YouTube-specific tag strategy:
      - Use descriptive keywords for video discoverability
      - Include broad topic tags and specific niche tags
      - Add educational/tutorial related tags if applicable
      - Include "#Shorts" if for short-form content
      - Use tags like #YouTube, #Subscribe, #Video, #Tutorial
      - Focus on searchable terms viewers use to find content`,
    'WhatsApp': `
      WhatsApp-specific strategy:
      - Minimal hashtag usage (WhatsApp Status doesn't prioritize hashtags)
      - Focus on emoji-based communication
      - Use relevant keywords without # symbol for better readability
      - Keep tags conversational and personal
      - Consider regional/local relevant terms
      - If using hashtags, keep them minimal and highly relevant`,
    'Instagram': `
      Instagram-specific strategy:
      - Mix of trending, niche, and community hashtags
      - Use location-based tags
      - Include Instagram-specific tags like #IGDaily, #Instamood
      - Utilize seasonal and trending hashtags`,
    'TikTok': `
      TikTok-specific strategy:
      - Trend-based hashtags and challenges
      - Include #FYP, #ForYou, #Viral
      - Use trending sounds and challenge hashtags
      - Mix popular and niche hashtags`,
    'LinkedIn': `
      LinkedIn-specific strategy:
      - Professional and industry-specific hashtags
      - Include #LinkedIn, #Professional, #Business
      - Use career and industry-related terms
      - Focus on thought leadership hashtags`,
  };

  const platformGuide = platformTagGuidelines[platform as keyof typeof platformTagGuidelines] || 'Use platform-appropriate hashtags for maximum reach and engagement.';

  const prompt = `Generate ${numTags} high-performing, strategic hashtags for the following:
Topic: ${topic}
Platform: ${platform}
Content Type: ${contentType}
${tone ? `Tone: ${tone}` : ''}

${platformGuide}

Instructions:
- Create a comprehensive hashtag strategy with ${numTags} carefully selected tags
- Include a MIX of: 5-8 trending/viral tags, 5-8 niche/specific tags, 3-5 community tags, 2-4 branded/location tags
- Ensure tags are platform-optimized and algorithm-friendly
- Avoid banned, shadowbanned, or overly saturated tags
- Focus on tags that your target audience actively searches for and engages with
- Include both popular (100K+ posts) and smaller community tags (10K-50K posts) for better reach
- Make sure tags fit the platform's culture and content type perfectly
- Output ONLY the hashtags, separated by spaces
- DO NOT include explanations, just the hashtag list

Generate a strategic, well-balanced hashtag mix for maximum visibility and engagement.`;

  try {
    const requestBody = {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: prompt },
      ],
      max_tokens: 200,
      temperature: 0.7,
    };
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify(requestBody),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Failed to generate tags. Please try again.`);
    }
    
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    
    if (!text || text.trim() === '') {
      throw new Error('Unable to generate tags at this time.');
    }
    
    const tags = text.split(/[,\s]+/).map((t: string) => t.replace(/^#/, '').trim()).filter(Boolean);
    
    if (tags.length === 0) {
      throw new Error('No valid tags were generated');
    }
    
    return tags;
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('network') || error.message.includes('fetch')) {
        throw new Error('Network error: Please check your internet connection and try again.');
      }
      throw error;
    }
    throw new Error('Failed to generate tags: An unknown error occurred.');
  }
}
