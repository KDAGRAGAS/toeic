'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, FileText, PlayCircle } from 'lucide-react';

interface Exam {
    _id: string;
    title: string;
    duration: number;
    questionCount: number;
    createdAt: string;
    tags: string[];
}

export default function ExamsPage() {
    const router = useRouter();
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExams = async () => {
            try {
                console.log('Fetching exams from API...');
                const res = await fetch('http://localhost:5000/api/exams');
                console.log('Response status:', res.status);

                const data = await res.json();
                console.log('API Response:', data);

                if (data.success) {
                    console.log('Setting exams:', data.exams);
                    setExams(data.exams);
                } else {
                    console.error('API returned success: false', data);
                }
            } catch (error) {
                console.error('Failed to fetch exams:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchExams();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50/50">
                <Header />
                <main className="container py-8">
                    <div className="text-center py-20">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-500">Loading exams...</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Header />

            <main className="container py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">Online Exams</h1>
                    <p className="text-muted-foreground mt-2">
                        Full-length TOEIC practice tests. 2 hours, 200 questions.
                    </p>
                </div>

                {/* Exam Grid */}
                {exams.length === 0 ? (
                    <div className="text-center py-20">
                        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No exams available yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {exams.map((exam) => (
                            <Card key={exam._id} className="hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <CardTitle className="text-xl">{exam.title}</CardTitle>
                                    <CardDescription className="flex items-center gap-2 mt-2">
                                        <Clock className="h-4 w-4" />
                                        {exam.duration} minutes
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                                            <FileText className="h-3 w-3 mr-1" />
                                            Full Test
                                        </Badge>
                                        <Badge variant="outline">
                                            {exam.questionCount} Questions
                                        </Badge>
                                        <Badge variant="outline">
                                            {exam.duration} Mins
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-4">
                                        Added {new Date(exam.createdAt).toLocaleDateString()}
                                    </p>
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        className="w-full bg-blue-600 hover:bg-blue-700"
                                        onClick={() => router.push(`/exams/${exam._id}/take`)}
                                    >
                                        <PlayCircle className="mr-2 h-4 w-4" />
                                        Start Test
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
