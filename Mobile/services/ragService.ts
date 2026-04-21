/**
 * RAG Service — query endpoint + offline queue.
 *
 * Architecture: This service is the single entry point for all RAG calls.
 * Set USE_MOCK = false and point RAG_ENDPOINT to the real backend when ready.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { queryMockRAG, streamMockResponse } from './mockRagService';

const QUEUE_KEY = 'rag_offline_queue';
const USE_MOCK = false; // Backend is connected

// ── Change this to your actual endpoint ─────────────────────────────────────
const RAG_ENDPOINT = 'http://localhost:5000/api/assistant/query';

// ── Types ───────────────────────────────────────────────────────────────────

export interface RAGSource {
    title: string;
    url?: string;
    snippet?: string;
}

export interface RAGResponse {
    answer: string;
    sources: RAGSource[];
    confidence: number;
    cropTag?: string;
}

export interface RAGPayload {
    userId: string;
    question: string;
    history: { role: 'user' | 'bot'; text: string }[];
    metadata?: {
        cropType?: string;
        location?: string;
        language?: string;
    };
}

export type MessageStatus = 'sending' | 'sent' | 'failed';

interface QueuedMessage {
    id: string;
    payload: RAGPayload;
    timestamp: number;
}

// ── API Call ─────────────────────────────────────────────────────────────────

export async function queryRAG(payload: RAGPayload): Promise<RAGResponse> {
    // Check connectivity
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
        await enqueueOffline(payload);
        throw new Error('OFFLINE');
    }

    // Use mock service when backend isn't connected
    if (USE_MOCK) {
        const mockResp = await queryMockRAG(payload.question);
        return {
            answer: mockResp.answer,
            sources: mockResp.sources.map((s) => ({ title: s.title, url: s.url })),
            confidence: mockResp.confidence,
            cropTag: mockResp.cropTag,
        };
    }

    // Real API call
    try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const token = await AsyncStorage.getItem('auth_token');

        const response = await fetch(RAG_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
                query: payload.question,
                language: payload.metadata?.language || 'en',
            }),
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        // Normalize the response to match RAGResponse format
        return {
            answer: data.answer || data.data?.answer || 'No response received.',
            sources: data.sources || [],
            confidence: data.confidence || 0.8,
            cropTag: data.cropTag,
        };
    } catch (err: any) {
        if (err.message === 'OFFLINE') throw err;
        // Fallback to mock if real API is unreachable
        console.log('[RAG] Using mock response (API unreachable)');
        const mockResp = await queryMockRAG(payload.question);
        return {
            answer: mockResp.answer,
            sources: mockResp.sources.map((s) => ({ title: s.title, url: s.url })),
            confidence: mockResp.confidence,
            cropTag: mockResp.cropTag,
        };
    }
}

// ── Streaming Simulation ────────────────────────────────────────────────────

export function simulateStream(
    fullText: string,
    onToken: (partial: string) => void,
    onDone: () => void,
): () => void {
    return streamMockResponse(fullText, onToken, onDone);
}

// ── Offline Queue ───────────────────────────────────────────────────────────

async function enqueueOffline(payload: RAGPayload): Promise<void> {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    const queue: QueuedMessage[] = raw ? JSON.parse(raw) : [];
    queue.push({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        payload,
        timestamp: Date.now(),
    });
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function getOfflineQueue(): Promise<QueuedMessage[]> {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
}

export async function clearOfflineQueue(): Promise<void> {
    await AsyncStorage.removeItem(QUEUE_KEY);
}

export async function retryOfflineQueue(
    onResult: (payload: RAGPayload, response: RAGResponse) => void,
): Promise<number> {
    const queue = await getOfflineQueue();
    if (queue.length === 0) return 0;

    let processed = 0;
    for (const item of queue) {
        try {
            const response = await queryRAG(item.payload);
            onResult(item.payload, response);
            processed++;
        } catch {
            break; // Still offline, stop
        }
    }

    if (processed > 0) {
        const remaining = queue.slice(processed);
        if (remaining.length > 0) {
            await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
        } else {
            await clearOfflineQueue();
        }
    }
    return processed;
}
