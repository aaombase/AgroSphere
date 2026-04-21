/**
 * ChatScreen — Full farmer-first chat UI.
 * Replaces the old static Advice tab.
 * Connects to RAG service (mock or real) via service layer.
 */
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    View,
    FlatList,
    StyleSheet,
    StatusBar,
    Alert,
    Platform,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FarmerColors } from '@/constants/theme';
import { queryRAG, simulateStream, type RAGPayload, type RAGResponse } from '@/services/ragService';
import { recordSave, recordHelpful, recordQuestion } from '@/services/gamificationService';
import { useConfetti } from '@/hooks/useChatAnimations';

// Components
import MessageBubble, { ChatMessage } from '@/components/chat/MessageBubble';
import Composer from '@/components/chat/Composer';
import TypingIndicator from '@/components/chat/TypingIndicator';
import SourceCard from '@/components/chat/SourceCard';
import ActionChips from '@/components/chat/ActionChips';
import RatingFeedback from '@/components/chat/RatingFeedback';
import ErrorCard from '@/components/chat/ErrorCard';
import GamificationBanner from '@/components/chat/GamificationBanner';
import ProfileModal from '@/components/chat/ProfileModal';
import OnboardingOverlay from '@/components/chat/OnboardingOverlay';
import ConfettiOverlay from '@/components/chat/ConfettiOverlay';

type MessageItem =
    | { type: 'message'; data: ChatMessage }
    | { type: 'typing' }
    | { type: 'sources'; data: { title: string; url?: string }[] }
    | { type: 'actions'; messageId: string }
    | { type: 'rating'; messageId: string }
    | { type: 'error'; messageId: string };

let messageIdCounter = 0;
function nextId() {
    return `msg_${Date.now()}_${++messageIdCounter}`;
}

export default function ChatScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const flatListRef = useRef<FlatList>(null);
    const cancelStreamRef = useRef<(() => void) | null>(null);

    // State
    const [items, setItems] = useState<MessageItem[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [profileVisible, setProfileVisible] = useState(false);
    const [gamificationKey, setGamificationKey] = useState(0);
    const [history, setHistory] = useState<{ role: 'user' | 'bot'; text: string }[]>([]);
    const [lastBotResponse, setLastBotResponse] = useState<RAGResponse | null>(null);
    const [lastUserQuestion, setLastUserQuestion] = useState('');

    const { particles, burst: confettiBurst } = useConfetti(16);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, []);

    // ── Send message ──────────────────────────────────────────────────────
    const handleSend = useCallback(async (text: string) => {
        if (isSending) return;
        setIsSending(true);

        const userMsgId = nextId();
        const userMessage: ChatMessage = {
            id: userMsgId,
            role: 'user',
            text,
            timestamp: Date.now(),
            status: 'sending',
        };

        // Add user message
        setItems((prev) => [...prev, { type: 'message', data: userMessage }]);
        setLastUserQuestion(text);
        scrollToBottom();

        // Show typing indicator
        setIsTyping(true);
        setItems((prev) => [...prev, { type: 'typing' }]);
        scrollToBottom();

        // Record question for gamification
        recordQuestion().catch(() => { });

        try {
            // Build payload
            const payload: RAGPayload = {
                userId: 'user_001',
                question: text,
                history: history.slice(-6),
                metadata: { language: t('common.appName') === 'FarmSmart' ? 'en' : 'hi' },
            };

            // Query RAG
            const response = await queryRAG(payload);
            setLastBotResponse(response);

            // Update user message status
            setItems((prev) =>
                prev.map((item) =>
                    item.type === 'message' && item.data.id === userMsgId
                        ? { ...item, data: { ...item.data, status: 'sent' as const } }
                        : item,
                ),
            );

            // Remove typing indicator
            setIsTyping(false);
            setItems((prev) => prev.filter((item) => item.type !== 'typing'));

            // Create bot message (streaming)
            const botMsgId = nextId();
            const botMessage: ChatMessage = {
                id: botMsgId,
                role: 'bot',
                text: '',
                timestamp: Date.now(),
                cropTag: response.cropTag,
                isStreaming: true,
                confidence: response.confidence,
            };

            setItems((prev) => [...prev, { type: 'message', data: botMessage }]);
            scrollToBottom();

            // Simulate streaming
            cancelStreamRef.current = simulateStream(
                response.answer,
                (partial) => {
                    setItems((prev) =>
                        prev.map((item) =>
                            item.type === 'message' && item.data.id === botMsgId
                                ? { ...item, data: { ...item.data, text: partial } }
                                : item,
                        ),
                    );
                    scrollToBottom();
                },
                () => {
                    // Streaming done — show sources, actions, rating
                    setItems((prev) => {
                        const updated = prev.map((item) =>
                            item.type === 'message' && item.data.id === botMsgId
                                ? { ...item, data: { ...item.data, isStreaming: false, text: response.answer } }
                                : item,
                        );
                        return [
                            ...updated,
                            ...(response.sources.length > 0
                                ? [{ type: 'sources' as const, data: response.sources }]
                                : []),
                            { type: 'actions' as const, messageId: botMsgId },
                            { type: 'rating' as const, messageId: botMsgId },
                        ];
                    });
                    scrollToBottom();
                },
            );

            // Update history
            setHistory((prev) => [
                ...prev,
                { role: 'user', text },
                { role: 'bot', text: response.answer },
            ]);
        } catch (err: any) {
            // Remove typing indicator
            setIsTyping(false);
            setItems((prev) => prev.filter((item) => item.type !== 'typing'));

            if (err.message === 'OFFLINE') {
                // Update user message status to sending (queued)
                setItems((prev) =>
                    prev.map((item) =>
                        item.type === 'message' && item.data.id === userMsgId
                            ? { ...item, data: { ...item.data, status: 'sending' as const } }
                            : item,
                    ),
                );
                Alert.alert(t('chat.offlineTitle'), t('chat.offlineMessage'));
            } else {
                // Update user message status to failed
                setItems((prev) =>
                    prev.map((item) =>
                        item.type === 'message' && item.data.id === userMsgId
                            ? { ...item, data: { ...item.data, status: 'failed' as const } }
                            : item,
                    ),
                );
                // Show error card
                setItems((prev) => [...prev, { type: 'error', messageId: userMsgId }]);
                scrollToBottom();
            }
        } finally {
            setIsSending(false);
        }
    }, [isSending, history, t, scrollToBottom]);

    // ── Action handlers ───────────────────────────────────────────────────
    const handleSaveAdvice = useCallback(async () => {
        confettiBurst();
        try {
            await recordSave();
            setGamificationKey((k) => k + 1);
        } catch { }
    }, [confettiBurst]);

    const handleAskFollowUp = useCallback(() => {
        // Focus the composer — user can type follow-up
    }, []);

    const handleRegenerate = useCallback(() => {
        if (lastUserQuestion) {
            handleSend(lastUserQuestion);
        }
    }, [lastUserQuestion, handleSend]);

    const handleSummarize = useCallback(() => {
        if (lastUserQuestion) {
            handleSend(`Summarize: ${lastUserQuestion}`);
        }
    }, [lastUserQuestion, handleSend]);

    const handleRate = useCallback(async (rating: 'helpful' | 'neutral' | 'unhelpful') => {
        if (rating === 'helpful') {
            confettiBurst();
            try {
                await recordHelpful();
                setGamificationKey((k) => k + 1);
            } catch { }
        }
    }, [confettiBurst]);

    const handleRetry = useCallback(() => {
        if (lastUserQuestion) {
            // Remove error card
            setItems((prev) => prev.filter((item) => item.type !== 'error'));
            handleSend(lastUserQuestion);
        }
    }, [lastUserQuestion, handleSend]);

    // ── Cleanup on unmount ────────────────────────────────────────────────
    useEffect(() => {
        return () => {
            if (cancelStreamRef.current) cancelStreamRef.current();
        };
    }, []);

    // ── Render items ──────────────────────────────────────────────────────
    const renderItem = useCallback(({ item }: { item: MessageItem }) => {
        switch (item.type) {
            case 'message':
                return <MessageBubble message={item.data} />;
            case 'typing':
                return <TypingIndicator />;
            case 'sources':
                return <SourceCard sources={item.data} />;
            case 'actions':
                return (
                    <ActionChips
                        onSaveAdvice={handleSaveAdvice}
                        onAskFollowUp={handleAskFollowUp}
                        onRegenerate={handleRegenerate}
                        onSummarize={handleSummarize}
                    />
                );
            case 'rating':
                return <RatingFeedback onRate={handleRate} />;
            case 'error':
                return <ErrorCard onRetry={handleRetry} />;
            default:
                return null;
        }
    }, [handleSaveAdvice, handleAskFollowUp, handleRegenerate, handleSummarize, handleRate, handleRetry]);

    const getItemKey = useCallback((_item: MessageItem, index: number) => {
        return `item_${index}`;
    }, []);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.white} />

            {/* Header with gamification */}
            <GamificationBanner
                onBadgePress={() => setProfileVisible(true)}
                refreshKey={gamificationKey}
            />

            {/* Chat area */}
            <View style={styles.flex}>
                <FlatList
                    ref={flatListRef}
                    data={items}
                    renderItem={renderItem}
                    keyExtractor={getItemKey}
                    contentContainerStyle={styles.chatContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    onContentSizeChange={() => scrollToBottom()}
                />

                {/* Composer */}
                <Composer onSend={handleSend} disabled={isSending} />
            </View>

            {/* Modals & Overlays */}
            <ProfileModal
                visible={profileVisible}
                onClose={() => setProfileVisible(false)}
            />

            <OnboardingOverlay onDismiss={() => { }} />

            {/* Confetti (positioned at center) */}
            <View style={styles.confettiContainer} pointerEvents="none">
                <ConfettiOverlay particles={particles} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: FarmerColors.backgroundCream,
    },
    flex: {
        flex: 1,
    },
    chatContent: {
        paddingVertical: 12,
        flexGrow: 1,
    },
    confettiContainer: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        zIndex: 999,
    },
});
