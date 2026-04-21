/**
 * TaskCard — Displays a scheduled farm task with edit/delete/complete actions.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FarmerColors } from '@/constants/theme';
import { FarmTask, TASK_CATEGORY_INFO } from '@/services/schedulerService';

interface Props {
    task: FarmTask;
    onToggleComplete: (id: string) => void;
    onEdit: (task: FarmTask) => void;
    onDelete: (id: string) => void;
}

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }: Props) {
    const catInfo = TASK_CATEGORY_INFO[task.category];

    return (
        <View style={[styles.container, task.completed && styles.completedContainer]}>
            <TouchableOpacity
                style={[styles.checkBox, task.completed && styles.checkBoxDone]}
                onPress={() => onToggleComplete(task.id)}
                activeOpacity={0.6}
            >
                {task.completed && <Text style={styles.checkMark}>✓</Text>}
            </TouchableOpacity>

            <View style={styles.content}>
                <View style={styles.titleRow}>
                    <Text style={styles.emoji}>{catInfo.emoji}</Text>
                    <Text style={[styles.title, task.completed && styles.completedTitle]}>
                        {task.title}
                    </Text>
                </View>
                {task.description ? (
                    <Text style={styles.description} numberOfLines={2}>
                        {task.description}
                    </Text>
                ) : null}
                <View style={styles.meta}>
                    {task.time && (
                        <Text style={styles.timeText}>🕐 {task.time}</Text>
                    )}
                    {task.hasReminder && (
                        <Text style={styles.reminderText}>🔔 Reminder</Text>
                    )}
                    <View style={[styles.categoryBadge, { backgroundColor: catInfo.color + '20' }]}>
                        <Text style={[styles.categoryText, { color: catInfo.color }]}>{catInfo.label}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity onPress={() => onEdit(task)} style={styles.actionBtn}>
                    <Text style={styles.actionText}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onDelete(task.id)} style={styles.actionBtn}>
                    <Text style={styles.actionText}>🗑️</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: FarmerColors.white,
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
        gap: 12,
    },
    completedContainer: {
        opacity: 0.6,
    },
    checkBox: {
        width: 26,
        height: 26,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: FarmerColors.primaryGreen,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkBoxDone: {
        backgroundColor: FarmerColors.primaryGreen,
        borderColor: FarmerColors.primaryGreen,
    },
    checkMark: {
        color: FarmerColors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    content: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    emoji: {
        fontSize: 18,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: FarmerColors.textDark,
        flex: 1,
    },
    completedTitle: {
        textDecorationLine: 'line-through',
        color: FarmerColors.textLight,
    },
    description: {
        fontSize: 13,
        color: FarmerColors.textMuted,
        marginTop: 4,
        lineHeight: 18,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 10,
        flexWrap: 'wrap',
    },
    timeText: {
        fontSize: 12,
        color: FarmerColors.textMuted,
    },
    reminderText: {
        fontSize: 12,
        color: FarmerColors.warning,
    },
    categoryBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: '600',
    },
    actions: {
        gap: 4,
    },
    actionBtn: {
        padding: 4,
    },
    actionText: {
        fontSize: 16,
    },
});
