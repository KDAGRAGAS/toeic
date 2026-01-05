'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, BookOpen, Target, Brain } from 'lucide-react';

interface WelcomeBannerProps {
    userName: string;
    unfinishedExam?: {
        id: string;
        title: string;
        progress: number;
    } | null;
}

export function WelcomeBanner({ userName, unfinishedExam }: WelcomeBannerProps) {
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <section className="space-y-4">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                    {getGreeting()}, {userName}! 👋
                </h1>
                <p className="text-muted-foreground mt-1">
                    {unfinishedExam
                        ? "You're almost there! Let's finish what you started."
                        : "Ready to beat your high score? Let's keep the momentum going."}
                </p>
            </div>

            {unfinishedExam ? (
                <Card className="bg-gradient-to-r from-blue-600 to-blue-500 text-white border-none shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl font-bold text-white">Continue where you left off</CardTitle>
                                <CardDescription className="text-blue-100 flex items-center gap-2 mt-2">
                                    <BookOpen className="h-4 w-4" />
                                    {unfinishedExam.title}
                                </CardDescription>
                            </div>
                            <Badge variant="secondary" className="hidden sm:flex bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border-none">
                                In Progress
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm font-medium text-blue-50">
                                <span>Progress</span>
                                <span>{unfinishedExam.progress}%</span>
                            </div>
                            <Progress value={unfinishedExam.progress} className="h-3 bg-blue-800/50" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-md border-none">
                            <PlayCircle className="mr-2 h-4 w-4" />
                            Resume Test
                        </Button>
                    </CardFooter>
                </Card>
            ) : (
                <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100 overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-indigo-700">
                            <Target className="h-5 w-5" />
                            Daily Challenge
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Keep your streak alive! Complete a quick 15-minute mini-test today.
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                            <span className="flex items-center gap-1"><Brain className="h-4 w-4" /> Mixed Skills</span>
                            <span className="font-semibold text-indigo-600">+50 XP</span>
                        </div>
                        <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                            Start Challenge
                        </Button>
                    </CardContent>
                </Card>
            )}
        </section>
    );
}
