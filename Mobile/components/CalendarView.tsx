/**
 * CalendarView — Simple monthly calendar grid for farm task scheduling.
 * Shows task indicator dots on dates. Tap to select date.
 */
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FarmerColors } from '@/constants/theme';

interface Props {
    selectedDate: string; // YYYY-MM-DD
    currentMonth: string; // YYYY-MM
    taskDates: Set<string>; // dates that have tasks
    onSelectDate: (date: string) => void;
    onChangeMonth: (yearMonth: string) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function getDaysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
    return new Date(year, month, 1).getDay();
}

export default function CalendarView({
    selectedDate,
    currentMonth,
    taskDates,
    onSelectDate,
    onChangeMonth,
}: Props) {
    const [year, month] = currentMonth.split('-').map(Number);
    const today = new Date().toISOString().split('T')[0];

    const calendarDays = useMemo(() => {
        const daysInMonth = getDaysInMonth(year, month - 1);
        const firstDay = getFirstDayOfMonth(year, month - 1);
        const days: (number | null)[] = [];

        for (let i = 0; i < firstDay; i++) days.push(null);
        for (let d = 1; d <= daysInMonth; d++) days.push(d);

        return days;
    }, [year, month]);

    const prevMonth = () => {
        const d = new Date(year, month - 2, 1);
        onChangeMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    };

    const nextMonth = () => {
        const d = new Date(year, month, 1);
        onChangeMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    };

    const formatDateStr = (day: number): string => {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            {/* Month Navigation */}
            <View style={styles.monthNav}>
                <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                    <Text style={styles.navBtnText}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.monthTitle}>{MONTHS[month - 1]} {year}</Text>
                <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                    <Text style={styles.navBtnText}>›</Text>
                </TouchableOpacity>
            </View>

            {/* Day Headers */}
            <View style={styles.dayHeaders}>
                {DAYS.map((d) => (
                    <Text key={d} style={styles.dayHeader}>{d}</Text>
                ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.grid}>
                {calendarDays.map((day, idx) => {
                    if (day === null) {
                        return <View key={`empty_${idx}`} style={styles.dayCell} />;
                    }

                    const dateStr = formatDateStr(day);
                    const isSelected = dateStr === selectedDate;
                    const isToday = dateStr === today;
                    const hasTask = taskDates.has(dateStr);

                    return (
                        <TouchableOpacity
                            key={dateStr}
                            style={[
                                styles.dayCell,
                                isToday && styles.todayCell,
                                isSelected && styles.selectedCell,
                            ]}
                            onPress={() => onSelectDate(dateStr)}
                            activeOpacity={0.6}
                        >
                            <Text
                                style={[
                                    styles.dayText,
                                    isToday && styles.todayText,
                                    isSelected && styles.selectedText,
                                ]}
                            >
                                {day}
                            </Text>
                            {hasTask && (
                                <View
                                    style={[
                                        styles.taskDot,
                                        isSelected && styles.taskDotSelected,
                                    ]}
                                />
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: FarmerColors.white,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
    },
    monthNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    navBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },
    navBtnText: {
        fontSize: 24,
        color: FarmerColors.textDark,
        fontWeight: '600',
    },
    monthTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    dayHeaders: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    dayHeader: {
        flex: 1,
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '600',
        color: FarmerColors.textLight,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: `${100 / 7}%`,
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
    },
    todayCell: {
        backgroundColor: FarmerColors.primaryGreen + '15',
    },
    selectedCell: {
        backgroundColor: FarmerColors.primaryGreen,
    },
    dayText: {
        fontSize: 15,
        fontWeight: '500',
        color: FarmerColors.textDark,
    },
    todayText: {
        color: FarmerColors.primaryGreen,
        fontWeight: '700',
    },
    selectedText: {
        color: FarmerColors.white,
        fontWeight: '700',
    },
    taskDot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: FarmerColors.primaryGreen,
        marginTop: 2,
    },
    taskDotSelected: {
        backgroundColor: FarmerColors.white,
    },
});
