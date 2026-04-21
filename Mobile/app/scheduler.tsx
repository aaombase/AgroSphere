/**
 * SchedulerScreen — Full farm task calendar and management.
 * Stack screen accessible from Home tab.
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
} from 'react-native';
import { useRouter } from 'expo-router';
import { FarmerColors } from '@/constants/theme';
import CalendarView from '@/components/CalendarView';
import TaskCard from '@/components/TaskCard';
import {
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    getTasksForDate,
    getTaskDatesForMonth,
    TASK_CATEGORY_INFO,
    type FarmTask,
    type TaskCategory,
} from '@/services/schedulerService';

function getToday(): string {
    return new Date().toISOString().split('T')[0];
}

function getCurrentMonth(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function SchedulerScreen() {
    const router = useRouter();
    const [selectedDate, setSelectedDate] = useState(getToday);
    const [currentMonth, setCurrentMonth] = useState(getCurrentMonth);
    const [tasks, setTasks] = useState<FarmTask[]>([]);
    const [taskDates, setTaskDates] = useState<Set<string>>(new Set());
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingTask, setEditingTask] = useState<FarmTask | null>(null);

    // Form state
    const [taskTitle, setTaskTitle] = useState('');
    const [taskDesc, setTaskDesc] = useState('');
    const [taskTime, setTaskTime] = useState('08:00');
    const [taskCategory, setTaskCategory] = useState<TaskCategory>('general');
    const [taskReminder, setTaskReminder] = useState(true);

    const loadData = useCallback(async () => {
        const [dayTasks, dates] = await Promise.all([
            getTasksForDate(selectedDate),
            getTaskDatesForMonth(currentMonth),
        ]);
        setTasks(dayTasks);
        setTaskDates(dates);
    }, [selectedDate, currentMonth]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSelectDate = (date: string) => {
        setSelectedDate(date);
        // Update month if different
        const ym = date.substring(0, 7);
        if (ym !== currentMonth) setCurrentMonth(ym);
    };

    const handleToggleComplete = async (id: string) => {
        await toggleTaskComplete(id);
        loadData();
    };

    const handleEdit = (task: FarmTask) => {
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskDesc(task.description);
        setTaskTime(task.time || '08:00');
        setTaskCategory(task.category);
        setTaskReminder(task.hasReminder);
        setShowAddModal(true);
    };

    const handleDelete = (id: string) => {
        Alert.alert('Delete Task', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await deleteTask(id);
                    loadData();
                },
            },
        ]);
    };

    const handleSubmit = async () => {
        if (!taskTitle.trim()) {
            Alert.alert('Error', 'Please enter a task title');
            return;
        }

        if (editingTask) {
            await updateTask(editingTask.id, {
                title: taskTitle.trim(),
                description: taskDesc.trim(),
                time: taskTime,
                category: taskCategory,
                hasReminder: taskReminder,
            });
        } else {
            await addTask({
                title: taskTitle.trim(),
                description: taskDesc.trim(),
                date: selectedDate,
                time: taskTime,
                category: taskCategory,
                hasReminder: taskReminder,
            });
        }

        resetForm();
        setShowAddModal(false);
        loadData();
    };

    const resetForm = () => {
        setTaskTitle('');
        setTaskDesc('');
        setTaskTime('08:00');
        setTaskCategory('general');
        setTaskReminder(true);
        setEditingTask(null);
    };

    const openAdd = () => {
        resetForm();
        setShowAddModal(true);
    };

    const todayStr = getToday();
    const dateLabel = selectedDate === todayStr ? 'Today' : new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Text style={styles.backBtnText}>‹ Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>📅 Farm Schedule</Text>
                </View>

                {/* Calendar */}
                <CalendarView
                    selectedDate={selectedDate}
                    currentMonth={currentMonth}
                    taskDates={taskDates}
                    onSelectDate={handleSelectDate}
                    onChangeMonth={setCurrentMonth}
                />

                {/* Tasks for Selected Date */}
                <View style={styles.tasksHeader}>
                    <View>
                        <Text style={styles.tasksTitle}>{dateLabel}</Text>
                        <Text style={styles.tasksCount}>
                            {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.7}>
                        <Text style={styles.addBtnText}>+ Add Task</Text>
                    </TouchableOpacity>
                </View>

                {tasks.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyEmoji}>🌿</Text>
                        <Text style={styles.emptyText}>No tasks for this day</Text>
                        <Text style={styles.emptyHint}>Tap + Add Task to create one</Text>
                    </View>
                ) : (
                    tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onToggleComplete={handleToggleComplete}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </ScrollView>

            {/* Add/Edit Task Modal */}
            <Modal visible={showAddModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingTask ? '✏️ Edit Task' : '➕ New Task'}
                            </Text>
                            <TouchableOpacity onPress={() => { setShowAddModal(false); resetForm(); }} style={styles.closeBtn}>
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder="Task title (e.g., Water tomatoes)"
                            value={taskTitle}
                            onChangeText={setTaskTitle}
                            placeholderTextColor={FarmerColors.textLight}
                            autoFocus
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Description (optional)"
                            value={taskDesc}
                            onChangeText={setTaskDesc}
                            placeholderTextColor={FarmerColors.textLight}
                            multiline
                        />

                        {/* Time */}
                        <View style={styles.timeRow}>
                            <Text style={styles.fieldLabel}>🕐 Time</Text>
                            <TextInput
                                style={styles.timeInput}
                                value={taskTime}
                                onChangeText={setTaskTime}
                                placeholder="HH:MM"
                                placeholderTextColor={FarmerColors.textLight}
                            />
                        </View>

                        {/* Category */}
                        <Text style={styles.fieldLabel}>Category</Text>
                        <View style={styles.catGrid}>
                            {(Object.entries(TASK_CATEGORY_INFO) as [TaskCategory, typeof TASK_CATEGORY_INFO[TaskCategory]][]).map(
                                ([key, info]) => (
                                    <TouchableOpacity
                                        key={key}
                                        style={[
                                            styles.catBtn,
                                            taskCategory === key && { borderColor: info.color, backgroundColor: info.color + '15' },
                                        ]}
                                        onPress={() => setTaskCategory(key)}
                                    >
                                        <Text style={styles.catEmoji}>{info.emoji}</Text>
                                        <Text style={[styles.catText, taskCategory === key && { color: info.color }]}>
                                            {info.label}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            )}
                        </View>

                        {/* Reminder Toggle */}
                        <TouchableOpacity
                            style={styles.reminderRow}
                            onPress={() => setTaskReminder(!taskReminder)}
                        >
                            <Text style={styles.reminderIcon}>{taskReminder ? '🔔' : '🔕'}</Text>
                            <Text style={styles.reminderLabel}>Set Reminder</Text>
                            <View style={[styles.toggle, taskReminder && styles.toggleActive]}>
                                <View style={[styles.toggleDot, taskReminder && styles.toggleDotActive]} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                            <Text style={styles.submitBtnText}>
                                {editingTask ? '✓ Update Task' : '✓ Create Task'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
    scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 40 },

    header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
    backBtn: { padding: 4 },
    backBtnText: { fontSize: 16, fontWeight: '600', color: FarmerColors.primaryGreen },
    headerTitle: { fontSize: 22, fontWeight: '700', color: FarmerColors.textDark },

    tasksHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 14 },
    tasksTitle: { fontSize: 18, fontWeight: '700', color: FarmerColors.textDark },
    tasksCount: { fontSize: 13, color: FarmerColors.textLight, marginTop: 2 },
    addBtn: { backgroundColor: FarmerColors.primaryGreen, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
    addBtnText: { fontSize: 14, fontWeight: '600', color: FarmerColors.white },

    emptyCard: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: FarmerColors.inputBorder },
    emptyEmoji: { fontSize: 40, marginBottom: 8 },
    emptyText: { fontSize: 16, fontWeight: '600', color: FarmerColors.textDark },
    emptyHint: { fontSize: 13, color: FarmerColors.textLight, marginTop: 4 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: FarmerColors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, paddingTop: 20, maxHeight: '85%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: '700', color: FarmerColors.textDark },
    closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
    closeBtnText: { fontSize: 16, color: FarmerColors.textMuted },

    input: { borderWidth: 1, borderColor: FarmerColors.inputBorder, borderRadius: 14, padding: 14, fontSize: 16, color: FarmerColors.textDark, backgroundColor: FarmerColors.inputBackground, marginBottom: 12 },
    textArea: { minHeight: 70, textAlignVertical: 'top' },

    timeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
    fieldLabel: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark, marginBottom: 8 },
    timeInput: { borderWidth: 1, borderColor: FarmerColors.inputBorder, borderRadius: 10, padding: 10, fontSize: 16, color: FarmerColors.textDark, backgroundColor: FarmerColors.inputBackground, width: 90, textAlign: 'center' },

    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    catBtn: { borderWidth: 1.5, borderColor: FarmerColors.inputBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', flexDirection: 'row', gap: 6 },
    catEmoji: { fontSize: 16 },
    catText: { fontSize: 13, fontWeight: '600', color: FarmerColors.textDark },

    reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, marginBottom: 16 },
    reminderIcon: { fontSize: 20 },
    reminderLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: FarmerColors.textDark },
    toggle: { width: 50, height: 28, borderRadius: 14, backgroundColor: FarmerColors.inputBackground, padding: 3, justifyContent: 'center' },
    toggleActive: { backgroundColor: FarmerColors.primaryGreen + '30' },
    toggleDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: FarmerColors.textLight },
    toggleDotActive: { backgroundColor: FarmerColors.primaryGreen, alignSelf: 'flex-end' },

    submitBtn: { backgroundColor: FarmerColors.primaryGreen, borderRadius: 14, height: 54, justifyContent: 'center', alignItems: 'center' },
    submitBtnText: { fontSize: 17, fontWeight: '600', color: FarmerColors.white },
});
