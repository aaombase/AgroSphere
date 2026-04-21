/**
 * Mock RAG Service — Standalone mock response logic.
 *
 * This file abstracts ALL mock behavior away from UI components.
 * When the real backend is ready, swap `USE_MOCK` in ragService.ts
 * and this file becomes unused — no UI changes needed.
 */

// ── Types ───────────────────────────────────────────────────────────────────

export interface MockRAGSource {
    title: string;
    url: string;
}

export interface MockRAGResponse {
    answer: string;
    sources: MockRAGSource[];
    confidence: number;
    cropTag?: string;
}

// ── Mock Response Bank ──────────────────────────────────────────────────────

const MOCK_RESPONSES: Record<string, MockRAGResponse> = {
    pest: {
        answer:
            "The symptoms you describe — yellowing leaves with brown spots — are consistent with leaf blight (Alternaria). Here's what I recommend:\n\n1. Remove and destroy the most affected leaves immediately.\n2. Apply Mancozeb (0.25%) spray as a protective fungicide.\n3. Ensure proper spacing between plants for air circulation.\n4. Avoid overhead irrigation — use drip or furrow.\n\n⚠️ Always wear protective gear when applying fungicides.",
        sources: [
            { title: 'TNAU Agritech Portal', url: '#' },
            { title: 'ICAR Disease Identification Guide', url: '#' },
            { title: 'Agriculture Journal 2023', url: '#' },
        ],
        confidence: 0.91,
        cropTag: 'Tomato',
    },
    harvest: {
        answer:
            "Based on the current growth stage and weather forecast, the optimal harvest window for your wheat crop is 5–7 days from now. Here are the indicators to watch:\n\n• Grain moisture should be around 14–16%\n• Straw should turn golden yellow\n• Grain should be hard when bitten\n\nThe weather forecast shows clear skies for the next week, which is ideal for harvesting.",
        sources: [
            { title: 'Crop Maturity Guide — ICAR', url: '#' },
            { title: 'IMD Weather Advisory', url: '#' },
        ],
        confidence: 0.87,
        cropTag: 'Wheat',
    },
    irrigation: {
        answer:
            "Based on current conditions, I recommend increasing watering frequency to twice daily during the morning (6–8 AM) and evening (5–7 PM). The soil moisture levels in your area are below optimal for this crop stage.\n\nAdditionally, consider applying a thin layer of mulch around the base of plants to retain moisture and reduce evaporation.\n\nDrip irrigation is 40% more efficient than flood irrigation for your field size.",
        sources: [
            { title: 'ICAR Irrigation Guide 2024', url: '#' },
            { title: 'KVK Advisory — Pune District', url: '#' },
            { title: 'Government Crop Guide', url: '#' },
        ],
        confidence: 0.89,
        cropTag: 'Wheat',
    },
    fertilizer: {
        answer:
            "For your current crop stage, I recommend the following fertilizer schedule:\n\n1. Apply 50 kg/ha of Urea (46-0-0) as a top dressing.\n2. Mix with 25 kg/ha of DAP (18-46-0) for phosphorus boost.\n3. Apply in the early morning when soil is moist.\n4. Water lightly after application.\n\n📅 Next application due in 15 days. Set a reminder!\n\nAvoid applying fertilizer during heavy rain forecast days.",
        sources: [
            { title: 'ICAR Nutrient Management', url: '#' },
            { title: 'Soil Health Card Recommendations', url: '#' },
        ],
        confidence: 0.85,
        cropTag: 'Rice',
    },
    soil: {
        answer:
            "Your soil analysis indicates:\n\n• pH Level: 6.8 (nearly optimal, range 6.0–7.0)\n• Nitrogen: Low — needs supplementation\n• Phosphorus: Adequate\n• Potassium: Moderate\n• Organic Matter: 2.1% (aim for 3%+)\n\nRecommendation: Add compost or vermicompost at 5 tonnes/hectare to improve organic matter. Consider green manuring with Dhaincha (Sesbania) in the next season.",
        sources: [
            { title: 'Soil Health Card Portal', url: '#' },
            { title: 'ICAR Soil Science Division', url: '#' },
        ],
        confidence: 0.92,
        cropTag: 'General',
    },
    weather: {
        answer:
            "7-Day Weather Forecast for your region:\n\n🌤 Mon–Tue: Clear skies, 32–35°C\n⛅ Wed: Partly cloudy, 30°C\n🌧 Thu–Fri: Light rain expected (15–20mm)\n🌤 Sat–Sun: Clear, 33°C\n\nAdvisory:\n• Complete any pending spray applications before Wednesday.\n• Prepare drainage channels before Thursday rain.\n• Good window for harvesting: Monday–Wednesday.\n• Avoid sowing seeds on Thursday–Friday.",
        sources: [
            { title: 'IMD Regional Forecast', url: '#' },
            { title: 'Agromet Advisory Service', url: '#' },
        ],
        confidence: 0.78,
    },
    market: {
        answer:
            "Current mandi prices in your region:\n\n🧅 Onion: ₹2,200/quintal (↑ 8% from last week)\n🍅 Tomato: ₹1,800/quintal (↓ 5%)\n🌾 Wheat: ₹2,400/quintal (stable)\n🌾 Rice: ₹2,100/quintal (↑ 3%)\n\nBest time to sell onions is now — prices are trending up due to reduced supply from Maharashtra.\n\nTip: Consider grading your produce before selling for 10–15% better rates.",
        sources: [
            { title: 'Agmarknet Price Data', url: '#' },
            { title: 'Government Crop Guide', url: '#' },
        ],
        confidence: 0.83,
    },
    default: {
        answer:
            "Based on current conditions, I recommend increasing watering frequency to twice daily during the morning (6–8 AM) and evening (5–7 PM). The soil moisture levels in your area are below optimal for this crop stage.\n\nAdditionally, consider applying a thin layer of mulch around the base of plants to retain moisture and reduce evaporation.\n\nFor more specific advice, try asking about:\n• Pest or disease management\n• Harvest timing\n• Fertilizer schedules\n• Soil health\n• Weather forecasts\n• Market prices",
        sources: [
            { title: 'Agriculture Journal 2023', url: '#' },
            { title: 'Government Crop Guide', url: '#' },
        ],
        confidence: 0.87,
        cropTag: 'General',
    },
};

// ── Keyword Matcher ─────────────────────────────────────────────────────────

function pickMockResponse(question: string): MockRAGResponse {
    const q = question.toLowerCase();
    if (q.includes('pest') || q.includes('disease') || q.includes('leaf') || q.includes('blight') || q.includes('rust') || q.includes('insect'))
        return MOCK_RESPONSES.pest;
    if (q.includes('harvest') || q.includes('ready') || q.includes('pick') || q.includes('maturity'))
        return MOCK_RESPONSES.harvest;
    if (q.includes('water') || q.includes('irrigat') || q.includes('drought') || q.includes('moisture'))
        return MOCK_RESPONSES.irrigation;
    if (q.includes('fertiliz') || q.includes('nutrient') || q.includes('urea') || q.includes('manure'))
        return MOCK_RESPONSES.fertilizer;
    if (q.includes('soil') || q.includes('ph') || q.includes('nitrogen') || q.includes('compost'))
        return MOCK_RESPONSES.soil;
    if (q.includes('weather') || q.includes('rain') || q.includes('forecast') || q.includes('temperature'))
        return MOCK_RESPONSES.weather;
    if (q.includes('market') || q.includes('price') || q.includes('mandi') || q.includes('sell'))
        return MOCK_RESPONSES.market;
    return MOCK_RESPONSES.default;
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Simulate a RAG query with artificial delays and random failures.
 * - Typing delay: 600–1200ms (randomized)
 * - 10% random failure rate
 * - Returns structured MockRAGResponse
 */
export async function queryMockRAG(question: string): Promise<MockRAGResponse> {
    // Simulate network delay (typing indicator period)
    const typingDelay = 600 + Math.random() * 600;
    await new Promise((resolve) => setTimeout(resolve, typingDelay));

    // 10% random failure to test error UI
    if (Math.random() < 0.1) {
        throw new Error('MOCK_FAILURE: Simulated server error. Please try again.');
    }

    // Additional "processing" delay
    const processingDelay = 200 + Math.random() * 400;
    await new Promise((resolve) => setTimeout(resolve, processingDelay));

    return pickMockResponse(question);
}

/**
 * Simulate streaming by appending words one-by-one.
 * Returns a cancel function.
 *
 * @param fullText  The complete answer text
 * @param onToken   Called with accumulating partial text
 * @param onDone    Called when streaming finishes
 * @returns         Cancel function to abort streaming
 */
export function streamMockResponse(
    fullText: string,
    onToken: (partial: string) => void,
    onDone: () => void,
): () => void {
    const words = fullText.split(' ');
    let i = 0;
    let partial = '';
    let cancelled = false;

    const interval = setInterval(() => {
        if (cancelled || i >= words.length) {
            clearInterval(interval);
            if (!cancelled) onDone();
            return;
        }
        // Append 2–3 words per tick for natural feel
        const chunk = Math.min(2 + Math.floor(Math.random() * 2), words.length - i);
        for (let j = 0; j < chunk; j++) {
            partial += (partial ? ' ' : '') + words[i++];
        }
        onToken(partial);
    }, 60 + Math.random() * 40);

    return () => {
        cancelled = true;
        clearInterval(interval);
    };
}
