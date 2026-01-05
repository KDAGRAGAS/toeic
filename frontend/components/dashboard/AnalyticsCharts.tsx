'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar
} from 'recharts';

interface AnalyticsChartsProps {
    performanceHistory: Array<{
        name: string;
        listening: number;
        reading: number;
    }>;
    skillRadar: {
        listening: number;
        reading: number;
    };
    weaknesses: string[];
}

export function AnalyticsCharts({ performanceHistory, skillRadar, weaknesses }: AnalyticsChartsProps) {
    const radarData = [
        { subject: 'Part 1-2', value: skillRadar.listening * 0.4 },
        { subject: 'Part 3-4', value: skillRadar.listening * 0.6 },
        { subject: 'Part 5-6', value: skillRadar.reading * 0.5 },
        { subject: 'Part 7', value: skillRadar.reading * 0.5 }
    ];

    return (
        <div className="space-y-6">
            {/* Score History Chart */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-blue-600" />
                                Performance History
                            </CardTitle>
                            <CardDescription>Last 5 Exam Scores</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={performanceHistory} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} domain={[0, 500]} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Line
                                type="monotone"
                                dataKey="listening"
                                name="Listening"
                                stroke="#2563EB"
                                strokeWidth={3}
                                dot={{ r: 4, strokeWidth: 2 }}
                                activeDot={{ r: 6 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="reading"
                                name="Reading"
                                stroke="#F97316"
                                strokeWidth={3}
                                dot={{ r: 4, strokeWidth: 2 }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Skill Radar Chart */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-purple-600" />
                        Skill Balance
                    </CardTitle>
                    <CardDescription>Strength across different parts</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="#E5E7EB" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#6B7280', fontSize: 12 }} />
                            <PolarRadiusAxis angle={90} domain={[0, 250]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                            <Radar name="Your Score" dataKey="value" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} />
                        </RadarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Weakness Analysis */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        Areas for Improvement
                    </CardTitle>
                    <CardDescription>Based on your recent mistakes</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {weaknesses.map((weakness, idx) => (
                            <Badge
                                key={idx}
                                variant="secondary"
                                className="px-3 py-1.5 text-sm bg-red-50 text-red-600 hover:bg-red-100 border border-red-100"
                            >
                                ⚠️ {weakness}
                            </Badge>
                        ))}
                        <Badge variant="secondary" className="px-3 py-1.5 text-sm bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-100">
                            ⚡ Time Management
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
