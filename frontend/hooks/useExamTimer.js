import { useState, useEffect } from 'react';

/**
 * Custom Hook: useExamTimer
 * Manages the exam countdown with persistence and auto-submission.
 * @param {string} examId - Unique ID for the exam (used for localStorage key)
 * @param {number} durationSeconds - Total duration in seconds
 * @param {function} onTimeUp - Callback when time reaches 0
 */
export default function useExamTimer(examId, durationSeconds, onTimeUp) {
    // Initialize with duration, will be overridden by localStorage if exists
    const [timeLeft, setTimeLeft] = useState(durationSeconds);
    const [isActive, setIsActive] = useState(false);

    // Load from LocalStorage on mount
    useEffect(() => {
        const savedTime = localStorage.getItem(`exam_timer_${examId}`);
        if (savedTime) {
            const parsedTime = parseInt(savedTime, 10);
            // If time is already 0, trigger finish immediately
            if (parsedTime <= 0) {
                setTimeLeft(0);
                if (onTimeUp) onTimeUp();
            } else {
                setTimeLeft(parsedTime);
            }
        }
        // Start the timer
        setIsActive(true);
    }, [examId, onTimeUp]);

    // Timer Tick
    useEffect(() => {
        let interval = null;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prevTime) => {
                    const newTime = prevTime - 1;
                    // Save to LocalStorage
                    localStorage.setItem(`exam_timer_${examId}`, newTime.toString());

                    if (newTime <= 0) {
                        clearInterval(interval);
                        if (onTimeUp) onTimeUp();
                        return 0;
                    }
                    return newTime;
                });
            }, 1000);
        } else if (timeLeft <= 0) {
            // Double safety ensure cleared
            if (interval) clearInterval(interval);
        }

        return () => clearInterval(interval);
    }, [isActive, timeLeft, examId, onTimeUp]);

    // Helper: Format seconds to HH:MM:SS
    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return { timeLeft, formatTime };
}
