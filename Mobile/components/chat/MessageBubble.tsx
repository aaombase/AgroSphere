/**
 * MessageBubble — Chat bubble for user and bot messages.
 * Left = bot/experts, Right = user.
 * Animated entrance via useMessageEntrance hook.
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useMessageEntrance } from '@/hooks/useChatAnimations';
import { FarmerColors } from '@/constants/theme';
import type { MessageStatus } from '@/services/ragService';

export interface ChatMessage {
    id: string;
    role: 'user' | 'bot';
    text: string;
    timestamp: number;
    cropTag?: string;
    status?: MessageStatus;
    isStreaming?: boolean;
    confidence?: number;
}

interface MessageBubbleProps {
    message: ChatMessage;
}

function StatusBadge({ status }: { status?: MessageStatus }) {
    if (!status || status === 'sent') return null;

    const config = {
        sending: { text: '⏳', color: FarmerColors.warning },
        failed: { text: '❌', color: FarmerColors.error },
    };

    const c = config[status];
    if (!c) return null;

    return (
        <Text style={[styles.statusText, { color: c.color }]}>
            {c.text} {status}
        </Text>
    );
}

export default function MessageBubble({ message }: MessageBubbleProps) {
    const { animStyle, enter } = useMessageEntrance();
    const isUser = message.role === 'user';

    useEffect(() => {
        enter();
    }, []);

    const formatTime = (ts: number) => {
        const d = new Date(ts);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <Animated.View
            style={[
                styles.container,
                isUser ? styles.containerRight : styles.containerLeft,
                animStyle,
            ]}
        >
            <View
                style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleBot,
                    message.isStreaming && styles.bubbleStreaming,
                ]}
            >
                <Text
                    style={[
                        styles.text,
                        isUser ? styles.textUser : styles.textBot,
                    ]}
                >
                    {message.text}
                    {message.isStreaming && <Text style={styles.cursor}>▌</Text>}
                </Text>
            </View>
            <View style={[styles.meta, isUser ? styles.metaRight : styles.metaLeft]}>
                <Text style={styles.time}>{formatTime(message.timestamp)}</Text>
                {message.cropTag && (
                    <Text style={styles.cropTag}>🌱 {message.cropTag}</Text>
                )}
                <StatusBadge status={message.status} />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 3,
        maxWidth: '100%',
    },
    containerLeft: {
        alignItems: 'flex-start',
    },
    containerRight: {
        alignItems: 'flex-end',
    },
    bubble: {
        maxWidth: '85%',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        minHeight: 48,
        justifyContent: 'center',
    },
    bubbleBot: {
        backgroundColor: FarmerColors.white,
        borderTopLeftRadius: 6,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
    },
    bubbleUser: {
        backgroundColor: FarmerColors.primaryGreen,
        borderTopRightRadius: 6,
    },
    bubbleStreaming: {
        borderColor: FarmerColors.primaryGreenLight,
        borderWidth: 1.5,
    },
    text: {
        fontSize: 15,
        lineHeight: 22,
    },
    textBot: {
        color: FarmerColors.textDark,
    },
    textUser: {
        color: FarmerColors.white,
    },
    cursor: {
        color: FarmerColors.primaryGreenLight,
        fontWeight: '300',
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 3,
        paddingHorizontal: 4,
    },
    metaLeft: {
        justifyContent: 'flex-start',
    },
    metaRight: {
        justifyContent: 'flex-end',
    },
    time: {
        fontSize: 11,
        color: FarmerColors.textLight,
    },
    cropTag: {
        fontSize: 11,
        color: FarmerColors.primaryGreen,
        fontWeight: '500',
    },
    statusText: {
        fontSize: 11,
        fontWeight: '500',
    },
});
