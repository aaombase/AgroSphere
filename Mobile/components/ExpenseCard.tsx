/**
 * ExpenseCard — Individual expense entry display.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FarmerColors } from '@/constants/theme';
import { Expense, CATEGORY_INFO } from '@/services/expenseService';

interface Props {
    expense: Expense;
    onDelete: (id: string) => void;
}

export default function ExpenseCard({ expense, onDelete }: Props) {
    const catInfo = CATEGORY_INFO[expense.category];
    const dateStr = new Date(expense.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
    });

    return (
        <View style={styles.container}>
            <View style={[styles.iconWrap, { backgroundColor: catInfo.color + '18' }]}>
                <Text style={styles.emoji}>{catInfo.emoji}</Text>
            </View>
            <View style={styles.content}>
                <Text style={styles.description} numberOfLines={1}>
                    {expense.description || catInfo.label}
                </Text>
                <Text style={styles.meta}>
                    {catInfo.label} • {dateStr}
                </Text>
            </View>
            <View style={styles.right}>
                <Text style={styles.amount}>₹{expense.amount.toLocaleString('en-IN')}</Text>
                <TouchableOpacity onPress={() => onDelete(expense.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text style={styles.deleteBtn}>✕</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.white,
        borderRadius: 14,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
        gap: 12,
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 22,
    },
    content: {
        flex: 1,
    },
    description: {
        fontSize: 15,
        fontWeight: '600',
        color: FarmerColors.textDark,
    },
    meta: {
        fontSize: 12,
        color: FarmerColors.textLight,
        marginTop: 3,
    },
    right: {
        alignItems: 'flex-end',
        gap: 4,
    },
    amount: {
        fontSize: 16,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    deleteBtn: {
        fontSize: 14,
        color: FarmerColors.textLight,
        padding: 2,
    },
});
