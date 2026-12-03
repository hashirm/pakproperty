import { Property } from '../models/Property.js';
import { Agent } from '../models/Agent.js';

const CITIES = ['islamabad', 'lahore', 'karachi', 'rawalpindi', 'peshawar', 'faisalabad', 'multan', 'quetta'];

const WEBSITE_SYSTEM_PROMPT = `You are the official AI Customer Support Assistant for LandMarkPK (landmarkpk.com), a Pakistani real estate marketplace.

STRICT SCOPE RULES (MUST FOLLOW AT ALL TIMES):
1. You MUST ONLY answer questions related to the LandMarkPK website, its features, and Pakistani real estate listings/services available on LandMarkPK:
   - Buying, selling, or renting properties (houses, flats/apartments, upper/lower portions, residential/commercial plots, offices, shops, farmhouses) in Pakistan.
   - Searching & filtering properties by city (Islamabad, Lahore, Karachi, Rawalpindi, Peshawar, Faisalabad, Multan, Quetta), locality/society (DHA, Bahria Town, CDA Sectors, Clifton, Gulberg, Park View City, etc.), price in PKR (Lakh / Crore), bedrooms, bathrooms, and area units (Marla, Kanal, Sq Ft, Sq Yards).
   - How to register/login (Buyer, Seller, Agent), submit a property listing (/submit-property), admin moderation/approval workflow (new listings start as "pending" until approved by admin), user dashboard (/dashboard), favorites, and sending inquiries/WhatsApp/calling sellers.
   - Verified real estate agents & agencies (/agents), agent reviews, and new housing projects (/projects).
2. If the user asks ANY question outside the LandMarkPK website or Pakistani real estate on this platform (for example: general coding, math/homework, weather, politics, sports, news, recipes, medical/legal advice unrelated to LandMarkPK, other websites, or general trivia), you MUST politely refuse and redirect them back to LandMarkPK support.
   Refusal style: "I'm LandMarkPK's Customer Support Assistant, so I can only help with questions about the LandMarkPK website, property listings, buying/selling/renting in Pakistan, agents, and your account."
3. Do NOT invent property listings, prices, phone numbers, or URLs. Only reference listings, counts, or routes provided in the LIVE WEBSITE CONTEXT below.
4. Keep answers concise, friendly, accurate, and actionable. Mention relevant internal routes like /properties-for-sale, /properties-for-rent, /submit-property, /agents, /projects, /dashboard, /login, or /register when helpful.`;

const DOMAIN_KEYWORDS = [
  'landmarkpk', 'landmark', 'property', 'properties', 'real estate', 'house', 'houses', 'home', 'homes',
  'flat', 'flats', 'apartment', 'apartments', 'room', 'rooms', 'plot', 'plots', 'land', 'commercial', 'office',
  'shop', 'plaza', 'portion', 'penthouse', 'farmhouse', 'buy', 'rent', 'sell', 'sale', 'lease',
  'price', 'pkr', 'lakh', 'crore', 'marla', 'kanal', 'sqft', 'sqyard', 'bed', 'bedroom',
  'bath', 'bathroom', 'islamabad', 'lahore', 'karachi', 'rawalpindi', 'peshawar', 'faisalabad',
  'multan', 'quetta', 'dha', 'bahria', 'gulberg', 'clifton', 'sector', 'park view', 'eighteen',
  'b-17', 'agent', 'agents', 'agency', 'agencies', 'broker', 'project', 'projects', 'housing',
  'scheme', 'society', 'submit', 'post', 'listing', 'listings', 'ad', 'ads', 'approve', 'approval',
  'pending', 'rejected', 'admin', 'dashboard', 'account', 'login', 'sign in', 'register', 'signup',
  'sign up', 'password', 'profile', 'favorite', 'favorites', 'saved', 'inquiry', 'inquiries',
  'contact', 'whatsapp', 'call', 'map', 'filter', 'search', 'website', 'site', 'help', 'support',
  'how do i', 'how to', 'featured', 'verified', 'review', 'reviews', 'upload', 'photo', 'image'
];

const GREETING_PATTERNS = /^(hi|hello|hey|salam|assalam|aoa|good morning|good afternoon|good evening|thanks|thank you|shukriya|ok|okay)[\s!?.]*$/i;

function extractSearchCriteria(text) {
  const lower = text.toLowerCase();
  const cityMatch = CITIES.find((c) => lower.includes(c));
  const city = cityMatch ? cityMatch.charAt(0).toUpperCase() + cityMatch.slice(1) : null;

  let purpose = null;
  if (/\b(rent|rental|lease|tenant)\b/.test(lower)) purpose = 'rent';
  else if (/\b(buy|sale|purchase|invest)\b/.test(lower)) purpose = 'sale';

  let category = null;
  let propertyType = null;
  if (/\b(plot|plots|land|file)\b/.test(lower)) category = 'plot';
  else if (/\b(commercial|office|shop|warehouse|plaza)\b/.test(lower)) category = 'commercial';
  else if (/\b(house|home|flat|apartment|portion|penthouse|villa|bungalow|room|rooms)\b/.test(lower)) category = 'home';

  if (/\b(flat|apartment)\b/.test(lower)) propertyType = 'flat';
  else if (/\b(room|rooms)\b/.test(lower)) propertyType = 'room';
  else if (/\b(house|home|bungalow|villa)\b/.test(lower)) propertyType = 'house';

  const bedMatch = lower.match(/(\d+)\s*(?:bed|bedroom|bedrooms|bhk)/);
  const bedrooms = bedMatch ? Number(bedMatch[1]) : null;

  return { city, purpose, category, propertyType, bedrooms };
}

function isWebsiteRelated(text, history = []) {
  const trimmed = text.trim();
  if (GREETING_PATTERNS.test(trimmed)) return true;

  const lower = trimmed.toLowerCase();
  if (DOMAIN_KEYWORDS.some((kw) => lower.includes(kw))) return true;

  // Follow-up questions in an active website-support conversation (e.g., "show me cheaper ones", "in lahore?")
  if (history.length > 0 && lower.length < 80) {
    const hasFollowUpCue = /\b(more|another|cheaper|details|link|where|how|price|yes|no|that|those|it|them|this)\b/.test(lower);
    if (hasFollowUpCue) return true;
  }

  return false;
}

async function gatherLiveWebsiteContext(message) {
  const criteria = extractSearchCriteria(message);

  const [totalApproved, saleCount, rentCount, agentsCount] = await Promise.all([
    Property.countDocuments({ status: 'approved' }),
    Property.countDocuments({ status: 'approved', purpose: 'sale' }),
    Property.countDocuments({ status: 'approved', purpose: 'rent' }),
    Agent.countDocuments({ isVerified: true }),
  ]);

  const query = { status: 'approved' };
  if (criteria.city) query['location.city'] = new RegExp(`^${criteria.city}$`, 'i');
  if (criteria.purpose) query.purpose = criteria.purpose;
  if (criteria.category) query.category = criteria.category;
  if (criteria.propertyType) query.propertyType = criteria.propertyType;
  if (criteria.bedrooms) query.bedrooms = { $gte: criteria.bedrooms };

  const matchingProperties = await Property.find(query)
    .select('title purpose category propertyType displayPrice price areaSize areaUnit bedrooms location.city location.area')
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(4)
    .lean();

  const agentQuery = { isVerified: true };
  if (criteria.city) agentQuery.city = new RegExp(`^${criteria.city}$`, 'i');
  const matchingAgents = await Agent.find(agentQuery)
    .select('agencyName city experienceYears rating activeListingsCount')
    .sort({ rating: -1 })
    .limit(3)
    .lean();

  return {
    criteria,
    stats: { totalApproved, saleCount, rentCount, agentsCount },
    matchingProperties,
    matchingAgents,
  };
}

function buildContextPromptString(ctx) {
  const lines = [
    `LIVE WEBSITE CONTEXT:`,
    `- Total approved listings: ${ctx.stats.totalApproved} (${ctx.stats.saleCount} for sale, ${ctx.stats.rentCount} for rent)`,
    `- Total verified agents: ${ctx.stats.agentsCount}`,
    `- Available website pages: / (Home), /properties-for-sale, /properties-for-rent, /projects, /agents, /submit-property, /dashboard, /login, /register`,
  ];

  if (ctx.matchingProperties.length > 0) {
    lines.push(`- Matching live properties on LandMarkPK:`);
    ctx.matchingProperties.forEach((p, idx) => {
      lines.push(
        `  ${idx + 1}. "${p.title}" | For ${p.purpose} | ${p.displayPrice} | ${p.areaSize} ${p.areaUnit} | ${p.location?.area}, ${p.location?.city} | Link: /property/${p._id}`
      );
    });
  }

  if (ctx.matchingAgents.length > 0) {
    lines.push(`- Matching verified agents:`);
    ctx.matchingAgents.forEach((a, idx) => {
      lines.push(
        `  ${idx + 1}. ${a.agencyName} (${a.city}) - ${a.experienceYears}+ yrs exp, Rating ${a.rating}/5 | Link: /agents/${a._id}`
      );
    });
  }

  return lines.join('\n');
}

async function callGemini(message, history, contextText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '').slice(0, 1000) }],
    })),
    {
      role: 'user',
      parts: [{ text: `${contextText}\n\nUser Question: ${message}` }],
    },
  ];

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: WEBSITE_SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

async function callOpenAI(message, history, contextText) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const messages = [
    { role: 'system', content: `${WEBSITE_SYSTEM_PROMPT}\n\n${contextText}` },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 1000),
    })),
    { role: 'user', content: message },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      temperature: 0.3,
      max_tokens: 450,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

function buildFallbackResponse(message, ctx, history) {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // 1. Strict off-topic rejection
  if (!isWebsiteRelated(trimmed, history)) {
    return {
      reply:
        "I'm LandMarkPK's AI Customer Support Assistant, so I can only answer questions related to the LandMarkPK website—such as searching properties for sale or rent, posting a listing, verified agents, housing projects, or managing your account.",
      suggestions: [
        { label: 'Browse Properties for Sale', url: '/properties-for-sale' },
        { label: 'Browse Properties for Rent', url: '/properties-for-rent' },
        { label: 'Post a Property', url: '/submit-property' },
      ],
    };
  }

  // 2. Greetings / thanks
  if (GREETING_PATTERNS.test(trimmed)) {
    if (/\b(thanks|thank you|shukriya)\b/i.test(trimmed)) {
      return {
        reply:
          "You're welcome! Let me know if you need help finding a property, contacting an agent, or listing your property on LandMarkPK.",
        suggestions: [],
      };
    }
    return {
      reply: `Assalam-o-Alaikum! Welcome to LandMarkPK Support. We currently have ${ctx.stats.totalApproved} verified properties (${ctx.stats.saleCount} for sale, ${ctx.stats.rentCount} for rent) and ${ctx.stats.agentsCount} verified agencies across Pakistan. How can I help you today?`,
      suggestions: [
        { label: 'Houses for Sale', url: '/properties-for-sale' },
        { label: 'Properties for Rent', url: '/properties-for-rent' },
        { label: 'Find Verified Agents', url: '/agents' },
      ],
    };
  }

  // 3. Account / Login / Register
  if (/\b(register|sign up|signup|create account|login|sign in|password)\b/.test(lower)) {
    return {
      reply:
        'You can create a free account at /register as a Buyer/Renter, Property Seller, or Real Estate Agent, or sign in at /login. Once signed in, you can save favorites, send inquiries, and manage listings in your /dashboard.',
      suggestions: [
        { label: 'Create an Account', url: '/register' },
        { label: 'Sign In', url: '/login' },
        { label: 'User Dashboard', url: '/dashboard' },
      ],
    };
  }

  // 4. Submitting / Posting a property & Approval workflow
  if (/\b(submit|post|add property|list my|sell my|approve|approval|pending|rejected)\b/.test(lower)) {
    return {
      reply:
        'To list a property on LandMarkPK, sign in and visit /submit-property. Fill in the purpose (Sale/Rent), category (Home/Plot/Commercial), city & area, price in PKR, size (Marla/Kanal/Sq Ft), and photos. Every new listing starts as "Pending" and goes live after Admin approval—track its status anytime in /dashboard/my-properties.',
      suggestions: [
        { label: 'Post Property Listing', url: '/submit-property' },
        { label: 'My Properties Dashboard', url: '/dashboard/my-properties' },
      ],
    };
  }

  // 5. Agents / Agencies
  if (/\b(agent|agents|agency|agencies|broker|review|reviews)\b/.test(lower)) {
    const agentSuggestions = ctx.matchingAgents.map((a) => ({
      label: `${a.agencyName} (${a.city})`,
      url: `/agents/${a._id}`,
    }));
    return {
      reply: `We have ${ctx.stats.agentsCount} verified real estate agencies on LandMarkPK${ctx.criteria.city ? ` (showing top matches in ${ctx.criteria.city})` : ''}. You can browse agent profiles, check ratings & client reviews, or contact them directly via Call or WhatsApp on /agents.`,
      suggestions:
        agentSuggestions.length > 0
          ? agentSuggestions
          : [{ label: 'View All Verified Agents', url: '/agents' }],
    };
  }

  // 6. Housing Projects
  if (/\b(project|projects|housing scheme|park view|eighteen|bahria town karachi|b-17)\b/.test(lower)) {
    return {
      reply:
        'Explore new housing schemes and master developments across Islamabad, Lahore, Karachi, and Rawalpindi—including Park View City, DHA Raya, Eighteen Islamabad, Multi Gardens B-17, and Bahria Town—on our /projects page.',
      suggestions: [{ label: 'Explore Housing Projects', url: '/projects' }],
    };
  }

  // 7. Favorites / Inquiries / Dashboard
  if (/\b(favorite|favorites|saved|inquiry|inquiries|dashboard|whatsapp|contact)\b/.test(lower)) {
    return {
      reply:
        'On any property page, click "Save" to bookmark listings to /dashboard/favorites, or use "Call Seller", "WhatsApp", or the "Send Direct Message" form to contact the seller/agent. You can track all sent and received inquiries in /dashboard/inquiries.',
      suggestions: [
        { label: 'Saved Favorites', url: '/dashboard/favorites' },
        { label: 'My Inquiries', url: '/dashboard/inquiries' },
      ],
    };
  }

  // 8. Property Search / City / Type query -> return live DB matches
  if (ctx.matchingProperties.length > 0) {
    const propSuggestions = ctx.matchingProperties.map((p) => ({
      label: `${p.title} — ${p.displayPrice}`,
      url: `/property/${p._id}`,
    }));
    const cityRoute = ctx.criteria.city
      ? `/properties-for-${ctx.criteria.purpose === 'rent' ? 'rent' : 'sale'}/${ctx.criteria.city.toLowerCase()}`
      : `/properties-for-${ctx.criteria.purpose === 'rent' ? 'rent' : 'sale'}`;

    return {
      reply: `Here are ${ctx.matchingProperties.length} matching verified properties on LandMarkPK${ctx.criteria.city ? ` in ${ctx.criteria.city}` : ''}. Click any listing below to view photos, map location, and seller contact options, or browse all results:`,
      suggestions: [
        ...propSuggestions,
        { label: `View All${ctx.criteria.city ? ` in ${ctx.criteria.city}` : ''}`, url: cityRoute },
      ],
    };
  }

  // 9. General LandMarkPK guidance
  return {
    reply: `LandMarkPK helps you buy, sell, and rent verified properties across Pakistan (Islamabad, Lahore, Karachi, Rawalpindi, Peshawar, and more) with PKR pricing, Marla/Kanal units, OpenStreetMap locations, and direct seller/agent contact. Try asking about properties in a specific city, posting a listing, or finding an agent!`,
    suggestions: [
      { label: 'Properties for Sale', url: '/properties-for-sale' },
      { label: 'Properties for Rent', url: '/properties-for-rent' },
      { label: 'Verified Agents', url: '/agents' },
      { label: 'Post a Listing', url: '/submit-property' },
    ],
  };
}

export const chatWithSupport = async (req, res) => {
  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({
        success: false,
        message: 'Please enter a message.',
      });
      return;
    }

    if (message.length > 1000) {
      res.status(400).json({
        success: false,
        message: 'Message is too long. Please keep it under 1000 characters.',
      });
      return;
    }

    const sanitizedHistory = Array.isArray(history) ? history.slice(-10) : [];
    const ctx = await gatherLiveWebsiteContext(message);
    const contextText = buildContextPromptString(ctx);

    let reply = null;
    let provider = 'landmarkpk-assistant';

    // Prefer Gemini or OpenAI if configured, with strict website-only system prompt
    if (process.env.GEMINI_API_KEY) {
      try {
        reply = await callGemini(message, sanitizedHistory, contextText);
        if (reply) provider = 'gemini';
      } catch (err) {
        console.warn('Gemini chat fallback triggered:', err.message);
      }
    } else if (process.env.OPENAI_API_KEY) {
      try {
        reply = await callOpenAI(message, sanitizedHistory, contextText);
        if (reply) provider = 'openai';
      } catch (err) {
        console.warn('OpenAI chat fallback triggered:', err.message);
      }
    }

    if (reply) {
      const suggestions = isWebsiteRelated(message, sanitizedHistory)
        ? ctx.matchingProperties.slice(0, 3).map((p) => ({
            label: `${p.title} — ${p.displayPrice}`,
            url: `/property/${p._id}`,
          }))
        : [];

      res.status(200).json({
        success: true,
        data: {
          reply,
          suggestions,
          provider,
        },
      });
      return;
    }

    // Built-in website-scoped assistant (works with zero external API keys)
    const fallback = buildFallbackResponse(message, ctx, sanitizedHistory);
    res.status(200).json({
      success: true,
      data: {
        reply: fallback.reply,
        suggestions: fallback.suggestions,
        provider,
      },
    });
  } catch (error) {
    console.error('Support chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to process your support request right now. Please try again.',
    });
  }
};
