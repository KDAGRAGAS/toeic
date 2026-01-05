'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from 'lucide-react';

interface GoalTrackerProps {
    currentScore: number;
    targetScore: number;
}

export function GoalTracker({ currentScore, targetScore }: GoalTrackerProps) {
    const percentage = Math.min((currentScore / targetScore) * 100, 100);
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-blue-700">
                    <Target className="h-5 w-5" />
                    Goal Tracker
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
                <div className="relative w-40 h-40">
                    <svg className="transform -rotate-90 w-40 h-40">
                        {/* Background circle */}
                        <circle
                            cx="80"
                            cy="80"
                            r={radius}
                            stroke="#E0E7FF"
                            strokeWidth="12"
                            fill="none"
                        />
                        {/* Progress circle */}
                        <circle
                            cx="80"
                            cy="80"
                            r={radius}
                            stroke="url(#gradient)"
                            strokeWidth="12"
                            fill="none"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                        />
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#3B82F6" />
                                <stop offset="100%" stopColor="#8B5CF6" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-gray-900">{currentScore}</span>
                        <span className="text-xs text-gray-500">/ {targetScore}</span>
                    </div>
                </div>
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                        <span className="font-semibold text-blue-600">{Math.round(percentage)}%</span> to your goal
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        {targetScore - currentScore} points to go!
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
