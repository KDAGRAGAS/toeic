"use client"

import React from "react"
import { Header } from "@/components/Header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PlayCircle, Star } from "lucide-react"
import { useUserStats } from "@/hooks/useUserStats"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts"
import { DailyVocab } from "@/components/dashboard/DailyVocab"
import { GoalTracker } from "@/components/dashboard/GoalTracker"

export default function DashboardPage() {
    const { data: userStats, loading } = useUserStats();

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (!userStats) {
        return (
            <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
                <p className="text-gray-500">Failed to load dashboard data.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Header />

            <main className="container py-8 space-y-8">

                {/* Welcome Banner with Resume Logic */}
                <WelcomeBanner
                    userName={userStats.user.name}
                    unfinishedExam={userStats.unfinished_exam}
                />

                {/* Main Grid: Analytics (Left) + Sidebar Widgets (Right) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left: Analytics & Charts (2/3 width) */}
                    <div className="lg:col-span-2">
                        <AnalyticsCharts
                            performanceHistory={userStats.performance_history}
                            skillRadar={userStats.skill_radar}
                            weaknesses={userStats.weaknesses}
                        />
                    </div>

                    {/* Right: Sidebar Widgets (1/3 width) */}
                    <div className="space-y-6">

                        {/* Goal Tracker */}
                        <GoalTracker
                            currentScore={userStats.user.current_score}
                            targetScore={userStats.user.target_score}
                        />

                        {/* Daily Vocab */}
                        <DailyVocab />

                        {/* Newest Exams List */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Newest Exams</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {[
                                    { title: "ETS 2024 - Test 5", tag: "#New", diff: "Hard" },
                                    { title: "Hacker TOEIC 2", tag: "#Trending", diff: "Medium" },
                                    { title: "Economy Vol 4 - Test 1", tag: "#Classic", diff: "Easy" }
                                ].map((exam, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 cursor-pointer group">
                                        <div>
                                            <h4 className="font-medium text-sm text-gray-900 group-hover:text-blue-600 transition-colors">{exam.title}</h4>
                                            <div className="flex gap-2 mt-1">
                                                <Badge variant="outline" className="text-[10px] px-1 py-0 h-5 border-blue-200 text-blue-700 bg-blue-50">
                                                    {exam.tag}
                                                </Badge>
                                                <span className="text-[10px] text-gray-500 flex items-center">{exam.diff}</span>
                                            </div>
                                        </div>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-400 group-hover:text-blue-600">
                                            <PlayCircle className="h-5 w-5" />
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                            <CardFooter>
                                <Button variant="outline" className="w-full">
                                    View All Exams
                                </Button>
                            </CardFooter>
                        </Card>

                        {/* Pro Upgrade Banner */}
                        <div className="rounded-xl bg-orange-50 p-6 border border-orange-100 text-center">
                            <div className="mx-auto w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-3">
                                <Star className="h-5 w-5 text-orange-600" />
                            </div>
                            <h3 className="font-semibold text-gray-900">Upgrade to Pro</h3>
                            <p className="text-sm text-gray-600 mt-1 mb-4">Unlock unlimited mock tests and AI explanations.</p>
                            <Button variant="ghost" className="text-orange-600 hover:text-orange-700 hover:bg-orange-100 font-semibold text-sm">
                                Learn More
                            </Button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    )
}
