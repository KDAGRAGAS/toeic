'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ExamState {
    examId: string | null;
    userAnswers: Record<string, string>; // { questionId: "A" | "B" | "C" | "D" }
    timeLeft: number; // in seconds
    currentQuestionIndex: number;

    setExamId: (id: string) => void;
    setAnswer: (questionId: string, answer: string) => void;
    setTimeLeft: (time: number) => void;
    setCurrentQuestionIndex: (index: number) => void;
    resetExam: () => void;
}

export const useExamStore = create<ExamState>()(
    persist(
        (set) => ({
            examId: null,
            userAnswers: {},
            timeLeft: 7200, // 120 minutes = 7200 seconds
            currentQuestionIndex: 0,

            setExamId: (id) => set({ examId: id }),
            setAnswer: (questionId, answer) =>
                set((state) => ({
                    userAnswers: { ...state.userAnswers, [questionId]: answer },
                })),
            setTimeLeft: (time) => set({ timeLeft: time }),
            setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index }),
            resetExam: () =>
                set({
                    examId: null,
                    userAnswers: {},
                    timeLeft: 7200,
                    currentQuestionIndex: 0,
                }),
        }),
        {
            name: 'exam-storage',
        }
    )
);
