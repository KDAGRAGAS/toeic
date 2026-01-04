'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

export default function AudioPlayer({ src, isRealTestMode = true }) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    // Prevent seeking in Real Test Mode
    const handleSeeking = (e) => {
        if (isRealTestMode) {
            // Revert to current actual time logic if user tries to scrub
            // Note: This is a basic protection. 
            // A more strict one requires tracking 'lastValidTime' state.
            // For now, we simply disable the slider in UI.
            e.preventDefault();
        }
    };

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            const current = audioRef.current.currentTime;
            const duration = audioRef.current.duration || 1;
            setProgress((current / duration) * 100);
        }
    };

    const handleEnded = () => {
        setIsPlaying(false);
        setProgress(100);
    };

    return (
        <div className="w-full bg-gray-100 rounded-lg p-3 flex items-center gap-3 shadow-sm border border-gray-200 my-2">
            <button
                onClick={togglePlay}
                className="flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors flex-shrink-0"
            >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>

            {/* Progress Bar */}
            <div className="flex-1 relative h-2 bg-gray-300 rounded-full overflow-hidden">
                <div
                    className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                />
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    // Only allow interaction if NOT real test mode
                    onChange={(e) => {
                        if (!isRealTestMode && audioRef.current) {
                            const val = Number(e.target.value);
                            const time = (val / 100) * audioRef.current.duration;
                            audioRef.current.currentTime = time;
                            setProgress(val);
                        }
                    }}
                    className={`absolute top-0 left-0 w-full h-full opacity-0 cursor-${isRealTestMode ? 'not-allowed' : 'pointer'}`}
                    disabled={isRealTestMode}
                />
            </div>

            <audio
                ref={audioRef}
                src={src}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                // In real test mode, we can try to block seeking via events too, 
                // but disabling the input is usually enough for UI.
                onSeeking={(e) => {
                    if (isRealTestMode) {
                        // Hard reset if they try to be clever with console or keys
                        // e.target.currentTime = lastKnownTime; // (requires robust state tracking)
                    }
                }}
            />
        </div>
    );
}
