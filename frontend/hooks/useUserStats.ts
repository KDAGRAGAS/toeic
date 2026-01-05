import { useState, useEffect } from 'react';

interface UserStats {
    user: {
        name: string;
        avatar: string | null;
        streak_days: number;
        level: string;
        current_score: number;
        target_score: number;
    };
    recent_activity: Array<{
        exam_title: string;
        score: number;
        date: string;
    }>;
    unfinished_exam: {
        id: string;
        title: string;
        progress: number;
    } | null;
    weaknesses: string[];
    skill_radar: {
        listening: number;
        reading: number;
    };
    performance_history: Array<{
        name: string;
        listening: number;
        reading: number;
    }>;
}

export function useUserStats(): { data: UserStats | null; loading: boolean } {
    const [data, setData] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate API call with mock data
        const fetchUserStats = async () => {
            try {
                // In production, this would be:
                // const res = await fetch('/api/user/stats', { headers: { Authorization: `Bearer ${token}` } });
                // const data = await res.json();

                // Mock data for now
                await new Promise(resolve => setTimeout(resolve, 500));

                const mockData: UserStats = {
                    user: {
                        name: "Thanh",
                        avatar: null,
                        streak_days: 12,
                        level: "Target 800+",
                        current_score: 650,
                        target_score: 800
                    },
                    recent_activity: [
                        { exam_title: "ETS 2024 Test 3", score: 720, date: "2026-01-03" },
                        { exam_title: "Hacker TOEIC 2", score: 680, date: "2026-01-01" },
                        { exam_title: "Economy Vol 4", score: 650, date: "2025-12-28" }
                    ],
                    unfinished_exam: {
                        id: "101",
                        title: "ETS 2024 Test 5",
                        progress: 65
                    },
                    weaknesses: ["Part 7", "Part 3"],
                    skill_radar: {
                        listening: 380,
                        reading: 340
                    },
                    performance_history: [
                        { name: "Test 1", listening: 350, reading: 300 },
                        { name: "Test 2", listening: 380, reading: 320 },
                        { name: "Test 3", listening: 400, reading: 310 },
                        { name: "Test 4", listening: 420, reading: 350 },
                        { name: "Test 5", listening: 440, reading: 380 }
                    ]
                };

                setData(mockData);
            } catch (error) {
                console.error('Failed to fetch user stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserStats();
    }, []);

    return { data, loading };
}
