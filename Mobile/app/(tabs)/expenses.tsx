/**
 * ExpenseScreen — Farm expense tracker with add/view/monthly summary.
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    TextInput,
    Modal,
    Alert,
    RefreshControl,
} from 'react-native';
import { FarmerColors } from '@/constants/theme';
import { ExpenseSkeleton } from '@/components/SkeletonLoader';
import ExpenseCard from '@/components/ExpenseCard';
import SimpleBarChart from '@/components/SimpleBarChart';
import {
    addExpense,
    deleteExpense,
    getExpenses,
    getMonthlyTotal,
    getMonthlySummary,
    CATEGORY_INFO,
    type Expense,
    type ExpenseCategory,
} from '@/services/expenseService';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function getCurrentMonth(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function ExpenseScreen() {
    const [loading, setLoading] = useState(true);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState(0);
    const [chartData, setChartData] = useState<{ label: string; value: number; color: string; emoji: string }[]>([]);
    const [currentMonth, setCurrentMonth] = useState(getCurrentMonth);
    const [showAddModal, setShowAddModal] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Add expense form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('seeds');

    const loadData = useCallback(async () => {
        try {
            const [exps, total, summary] = await Promise.all([
                getExpenses(currentMonth),
                getMonthlyTotal(currentMonth),
                getMonthlySummary(currentMonth),
            ]);
            setExpenses(exps);
            setMonthlyTotal(total);

            // Build chart data
            const chart = (Object.entries(summary) as [ExpenseCategory, number][])
                .filter(([_, val]) => val > 0)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, val]) => ({
                    label: CATEGORY_INFO[cat].label,
                    value: val,
                    color: CATEGORY_INFO[cat].color,
                    emoji: CATEGORY_INFO[cat].emoji,
                }));
            setChartData(chart);
        } catch (e) {
            console.error('[Expenses] Load error:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [currentMonth]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const handleAddExpense = async () => {
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount');
            return;
        }

        await addExpense({
            amount: numAmount,
            category: selectedCategory,
            description: description.trim() || CATEGORY_INFO[selectedCategory].label,
            date: new Date().toISOString().split('T')[0],
        });

        setAmount('');
        setDescription('');
        setSelectedCategory('seeds');
        setShowAddModal(false);
        loadData();
    };

    const handleDeleteExpense = async (id: string) => {
        Alert.alert('Delete Expense', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await deleteExpense(id);
                    loadData();
                },
            },
        ]);
    };

    const [year, month] = currentMonth.split('-').map(Number);
    const monthLabel = `${MONTHS[month - 1]} ${year}`;

    const prevMonth = () => {
        const d = new Date(year, month - 2, 1);
        setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    };
    const nextMonth = () => {
        const d = new Date(year, month, 1);
        setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
                <View style={styles.headerArea}>
                    <Text style={styles.headerTitle}>💰 Expenses</Text>
                </View>
                <ExpenseSkeleton />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
            >
                <Text style={styles.headerTitle}>💰 Expenses</Text>

                {/* Month Navigation */}
                <View style={styles.monthNav}>
                    <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                        <Text style={styles.navBtnText}>‹</Text>
                    </TouchableOpacity>
                    <Text style={styles.monthTitle}>{monthLabel}</Text>
                    <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                        <Text style={styles.navBtnText}>›</Text>
                    </TouchableOpacity>
                </View>

                {/* Monthly Total Card */}
                <View style={styles.totalCard}>
                    <Text style={styles.totalLabel}>Total Spend</Text>
                    <Text style={styles.totalAmount}>₹{monthlyTotal.toLocaleString('en-IN')}</Text>
                    <Text style={styles.totalMonth}>{monthLabel}</Text>
                </View>

                {/* Bar Chart */}
                {chartData.length > 0 && (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Spending by Category</Text>
                        <SimpleBarChart data={chartData} height={120} />
                    </View>
                )}

                {/* Expense List */}
                <View style={styles.listHeader}>
                    <Text style={styles.sectionTitle}>Transactions</Text>
                    <Text style={styles.listCount}>{expenses.length} items</Text>
                </View>

                {expenses.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyEmoji}>📝</Text>
                        <Text style={styles.emptyText}>No expenses this month</Text>
                        <Text style={styles.emptyHint}>Tap + to add your first expense</Text>
                    </View>
                ) : (
                    expenses.map((exp) => (
                        <ExpenseCard key={exp.id} expense={exp} onDelete={handleDeleteExpense} />
                    ))
                )}
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowAddModal(true)}
                activeOpacity={0.8}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            {/* Add Expense Modal */}
            <Modal visible={showAddModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Expense</Text>
                            <TouchableOpacity onPress={() => setShowAddModal(false)} style={styles.closeBtn}>
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Amount */}
                        <View style={styles.amountRow}>
                            <Text style={styles.currency}>₹</Text>
                            <TextInput
                                style={styles.amountInput}
                                placeholder="0"
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                placeholderTextColor={FarmerColors.textLight}
                                autoFocus
                            />
                        </View>

                        {/* Description */}
                        <TextInput
                            style={styles.descInput}
                            placeholder="What was this expense for?"
                            value={description}
                            onChangeText={setDescription}
                            placeholderTextColor={FarmerColors.textLight}
                        />

                        {/* Category Selection */}
                        <Text style={styles.catLabel}>Category</Text>
                        <View style={styles.catGrid}>
                            {(Object.entries(CATEGORY_INFO) as [ExpenseCategory, typeof CATEGORY_INFO[ExpenseCategory]][]).map(
                                ([key, info]) => (
                                    <TouchableOpacity
                                        key={key}
                                        style={[
                                            styles.catBtn,
                                            selectedCategory === key && { borderColor: info.color, backgroundColor: info.color + '15' },
                                        ]}
                                        onPress={() => setSelectedCategory(key)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={styles.catEmoji}>{info.emoji}</Text>
                                        <Text style={[styles.catText, selectedCategory === key && { color: info.color }]}>
                                            {info.label}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            )}
                        </View>

                        {/* Submit */}
                        <TouchableOpacity style={styles.submitBtn} onPress={handleAddExpense}>
                            <Text style={styles.submitBtnText}>💰 Add Expense</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
    scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 100 },
    headerArea: { paddingHorizontal: 20, paddingTop: 56 },
    headerTitle: { fontSize: 24, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 16 },

    monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    navBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: FarmerColors.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: FarmerColors.inputBorder },
    navBtnText: { fontSize: 22, color: FarmerColors.textDark, fontWeight: '600' },
    monthTitle: { fontSize: 17, fontWeight: '700', color: FarmerColors.textDark },

    totalCard: { backgroundColor: FarmerColors.primaryGreen, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16 },
    totalLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
    totalAmount: { fontSize: 36, fontWeight: '800', color: FarmerColors.white, marginVertical: 4 },
    totalMonth: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },

    chartCard: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: FarmerColors.inputBorder },
    chartTitle: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark, marginBottom: 4 },

    listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: FarmerColors.textDark },
    listCount: { fontSize: 13, color: FarmerColors.textLight },

    emptyCard: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: FarmerColors.inputBorder },
    emptyEmoji: { fontSize: 40, marginBottom: 8 },
    emptyText: { fontSize: 16, fontWeight: '600', color: FarmerColors.textDark },
    emptyHint: { fontSize: 13, color: FarmerColors.textLight, marginTop: 4 },

    fab: { position: 'absolute', bottom: 24, right: 24, width: 60, height: 60, borderRadius: 30, backgroundColor: FarmerColors.primaryGreen, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: FarmerColors.primaryGreenDark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    fabText: { fontSize: 28, color: FarmerColors.white, fontWeight: '300', marginTop: -1 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: FarmerColors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, paddingTop: 20, maxHeight: '80%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 22, fontWeight: '700', color: FarmerColors.textDark },
    closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
    closeBtnText: { fontSize: 16, color: FarmerColors.textMuted },

    amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    currency: { fontSize: 32, fontWeight: '700', color: FarmerColors.textDark, marginRight: 8 },
    amountInput: { flex: 1, fontSize: 36, fontWeight: '700', color: FarmerColors.textDark, padding: 0 },

    descInput: { borderWidth: 1, borderColor: FarmerColors.inputBorder, borderRadius: 14, padding: 14, fontSize: 16, color: FarmerColors.textDark, backgroundColor: FarmerColors.inputBackground, marginBottom: 16 },

    catLabel: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark, marginBottom: 10 },
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    catBtn: { borderWidth: 1.5, borderColor: FarmerColors.inputBorder, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', flexDirection: 'row', gap: 6 },
    catEmoji: { fontSize: 18 },
    catText: { fontSize: 13, fontWeight: '600', color: FarmerColors.textDark },

    submitBtn: { backgroundColor: FarmerColors.primaryGreen, borderRadius: 14, height: 54, justifyContent: 'center', alignItems: 'center' },
    submitBtnText: { fontSize: 17, fontWeight: '600', color: FarmerColors.white },
});
