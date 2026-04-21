/**
 * Gamification Service — AsyncStorage-backed points, streaks, and badges.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    points: 'gamification_points',
    streak: 'gamification_streak',
    lastActive: 'gamification_lastActive',
    badges: 'gamification_badges',
    savedCount: 'gamification_savedCount',
    helpfulCount: 'gamification_helpfulCount',
};

export interface Badge {
    id: string;
    title: string;
    emoji: string;
    description: string;
    threshold: number;
    earned: boolean;
    earnedAt?: string;
}

export interface GamificationState {
    points: number;
    level: number;
    levelProgress: number; // 0–1
    streak: number;
    badges: Badge[];
}

const BADGE_DEFS: Omit<Badge, 'earned' | 'earnedAt'>[] = [
    { id: 'first_save', title: 'First Save', emoji: '🌱', description: 'Saved your first advice', threshold: 1 },
    { id: 'five_helpful', title: 'Helpful Hand', emoji: '🤝', description: 'Rated 5 answers helpful', threshold: 5 },
    { id: 'ten_saves', title: 'Knowledge Keeper', emoji: '📚', description: 'Saved 10 pieces of advice', threshold: 10 },
    { id: 'streak_3', title: '3-Day Streak', emoji: '🔥', description: 'Used the app 3 days in a row', threshold: 3 },
    { id: 'streak_7', title: 'Weekly Warrior', emoji: '⚡', description: 'Used the app 7 days in a row', threshold: 7 },
    { id: 'first_question', title: 'Curious Farmer', emoji: '❓', description: 'Asked your first question', threshold: 1 },
    { id: 'fifty_points', title: 'Rising Star', emoji: '⭐', description: 'Earned 50 points', threshold: 50 },
    { id: 'hundred_points', title: 'Farm Expert', emoji: '🏆', description: 'Earned 100 points', threshold: 100 },
];

// Points per level = 30 + level*10
function getLevelInfo(points: number): { level: number; progress: number } {
    let remaining = points;
    let level = 1;
    while (true) {
        const needed = 30 + level * 10;
        if (remaining < needed) return { level, progress: remaining / needed };
        remaining -= needed;
        level++;
    }
}

async function getNum(key: string): Promise<number> {
    const val = await AsyncStorage.getItem(key);
    return val ? parseInt(val, 10) : 0;
}

export async function getGamificationState(): Promise<GamificationState> {
    const points = await getNum(KEYS.points);
    const streak = await updateStreak();
    const savedCount = await getNum(KEYS.savedCount);
    const helpfulCount = await getNum(KEYS.helpfulCount);
    const { level, progress } = getLevelInfo(points);

    const earnedRaw = await AsyncStorage.getItem(KEYS.badges);
    const earned: Record<string, string> = earnedRaw ? JSON.parse(earnedRaw) : {};

    const badges: Badge[] = BADGE_DEFS.map((b) => ({
        ...b,
        earned: !!earned[b.id],
        earnedAt: earned[b.id],
    }));

    return { points, level, levelProgress: progress, streak, badges };
}

export async function addPoints(amount: number): Promise<{ newPoints: number; newBadges: Badge[] }> {
    const current = await getNum(KEYS.points);
    const newPoints = current + amount;
    await AsyncStorage.setItem(KEYS.points, String(newPoints));

    const newBadges = await checkPointBadges(newPoints);
    return { newPoints, newBadges };
}

export async function recordSave(): Promise<Badge[]> {
    const count = (await getNum(KEYS.savedCount)) + 1;
    await AsyncStorage.setItem(KEYS.savedCount, String(count));
    await addPoints(10);
    const first = await checkBadge('first_save', count);
    const ten = await checkBadge('ten_saves', count);
    return first.concat(ten);
}

export async function recordHelpful(): Promise<Badge[]> {
    const count = (await getNum(KEYS.helpfulCount)) + 1;
    await AsyncStorage.setItem(KEYS.helpfulCount, String(count));
    await addPoints(5);
    return checkBadge('five_helpful', count);
}

export async function recordQuestion(): Promise<Badge[]> {
    await addPoints(2);
    return checkBadge('first_question', 1);
}

async function updateStreak(): Promise<number> {
    const lastRaw = await AsyncStorage.getItem(KEYS.lastActive);
    const today = new Date().toDateString();
    const streak = await getNum(KEYS.streak);

    if (lastRaw === today) return streak;

    const yesterday = new Date(Date.now() - 86400000).toDateString();
    let newStreak: number;

    if (lastRaw === yesterday) {
        newStreak = streak + 1;
    } else {
        newStreak = 1;
    }

    await AsyncStorage.setItem(KEYS.streak, String(newStreak));
    await AsyncStorage.setItem(KEYS.lastActive, today);

    // Check streak badges
    await checkBadge('streak_3', newStreak);
    await checkBadge('streak_7', newStreak);

    return newStreak;
}

async function checkBadge(id: string, value: number): Promise<Badge[]> {
    const def = BADGE_DEFS.find((b) => b.id === id);
    if (!def || value < def.threshold) return [];

    const earnedRaw = await AsyncStorage.getItem(KEYS.badges);
    const earned: Record<string, string> = earnedRaw ? JSON.parse(earnedRaw) : {};
    if (earned[id]) return [];

    earned[id] = new Date().toISOString();
    await AsyncStorage.setItem(KEYS.badges, JSON.stringify(earned));

    return [{ ...def, earned: true, earnedAt: earned[id] }];
}

async function checkPointBadges(points: number): Promise<Badge[]> {
    const results: Badge[] = [];
    if (points >= 50) results.push(...await checkBadge('fifty_points', points));
    if (points >= 100) results.push(...await checkBadge('hundred_points', points));
    return results;
}
