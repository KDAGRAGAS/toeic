'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useExamStore } from '@/store/examStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, AlertCircle, Volume2 } from 'lucide-react';

interface Resource {
    type: 'audio' | 'image' | 'text';
    url: string | null;
    content: string | null;
    filename: string | null;
}

interface Question {
    _id: string;
    question_number: number;
    text: string;
    options: string[];
    correct_answer: string;
    explanation?: string;
}

interface Group {
    _id: string;
    group_id: string;
    resources: Resource[];
    questions: Question[];
}

interface Part {
    _id: string;
    part_number: number;
    title: string;
    directions?: string;
    global_audio: string | null;
    groups: Group[];
}

interface ExamData {
    _id: string;
    title: string;
    duration: number;
    parts: Part[];
}

export default function ExamTakePage() {
    const params = useParams();
    const router = useRouter();
    const examId = params.id as string;

    const { userAnswers, timeLeft, setExamId, setAnswer, setTimeLeft, resetExam } = useExamStore();

    const [examData, setExamData] = useState<ExamData | null>(null);
    const [loading, setLoading] = useState(true);
    const [activePart, setActivePart] = useState(1);
    const [flatQuestions, setFlatQuestions] = useState<Array<{ questionId: string; questionNumber: number; partNumber: number }>>([]);
    const [globalAudioPlaying, setGlobalAudioPlaying] = useState(false);

    // Fetch exam data
    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/exams/${examId}`);
                const data = await res.json();
                setExamData(data);
                setExamId(examId);

                // Flatten questions for bubble grid
                const flattened: Array<{ questionId: string; questionNumber: number; partNumber: number }> = [];
                data.parts.forEach((part: Part) => {
                    part.groups.forEach((group) => {
                        group.questions.forEach((q) => {
                            flattened.push({
                                questionId: q._id,
                                questionNumber: q.question_number,
                                partNumber: part.part_number
                            });
                        });
                    });
                });
                setFlatQuestions(flattened.sort((a, b) => a.questionNumber - b.questionNumber));
            } catch (error) {
                console.error('Failed to fetch exam:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchExam();
    }, [examId, setExamId]);

    // Timer countdown
    useEffect(() => {
        if (timeLeft <= 0) {
            handleSubmit();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, setTimeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSubmit = async () => {
        const unanswered = flatQuestions.length - Object.keys(userAnswers).length;

        if (unanswered > 0) {
            const confirmed = confirm(`You have ${unanswered} unanswered questions. Submit anyway?`);
            if (!confirmed) return;
        }

        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}')?.token;
            const res = await fetch(`http://localhost:5000/api/exams/${examId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userAnswers,
                    duration: (examData?.duration || 120) * 60 - timeLeft
                })
            });

            const data = await res.json();
            if (data.success) {
                resetExam();
                router.push(`/exam/${examId}/result/${data.resultId}`);
            }
        } catch (error) {
            console.error('Failed to submit exam:', error);
            alert('Failed to submit exam. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading exam...</p>
                </div>
            </div>
        );
    }

    if (!examData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">Exam not found.</p>
            </div>
        );
    }

    const answeredCount = Object.keys(userAnswers).length;
    const activePartData = examData.parts.find(p => p.part_number === activePart);

    return (
        <div className="h-screen flex flex-col bg-gray-50">
            {/* Top Bar */}
            <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
                <h1 className="text-xl font-bold">{examData.title}</h1>
                <div className="flex items-center gap-4">
                    <Badge variant="outline" className="text-sm">
                        {answeredCount} / {flatQuestions.length} Answered
                    </Badge>
                    <div className={`flex items-center gap-2 font-mono text-lg font-bold ${timeLeft < 600 ? 'text-red-600' : 'text-gray-900'}`}>
                        <Clock className="h-5 w-5" />
                        {formatTime(timeLeft)}
                    </div>
                </div>
            </div>

            {/* Main Content: Split Screen */}
            <div className="flex-1 flex overflow-hidden">

                {/* LEFT: Question Viewer */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Part Tabs */}
                    <div className="sticky top-0 bg-gray-50 z-10 pb-4 mb-6 border-b">
                        <div className="flex gap-2 flex-wrap">
                            {examData.parts.map((part) => (
                                <Button
                                    key={part.part_number}
                                    variant={activePart === part.part_number ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setActivePart(part.part_number)}
                                >
                                    Part {part.part_number}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Global Listening Audio (Part 1-4) */}
                    {activePartData?.global_audio && (
                        <Card className="p-4 mb-6 bg-blue-50 border-blue-200">
                            <div className="flex items-center gap-3">
                                <Volume2 className="h-5 w-5 text-blue-600" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-blue-900 mb-2">
                                        Listening Audio (45 minutes)
                                    </p>
                                    <audio
                                        controls
                                        className="w-full"
                                        onPlay={() => setGlobalAudioPlaying(true)}
                                        onPause={() => setGlobalAudioPlaying(false)}
                                    >
                                        <source src={activePartData.global_audio} />
                                    </audio>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Render Active Part */}
                    {activePartData && (
                        <div>
                            <h2 className="text-2xl font-bold mb-2">{activePartData.title}</h2>
                            {activePartData.directions && (
                                <p className="text-sm text-gray-600 mb-6 italic">{activePartData.directions}</p>
                            )}

                            {/* Render Groups */}
                            <div className="space-y-8">
                                {activePartData.groups.map((group) => (
                                    <Card key={group._id} className="p-6">
                                        {/* Group Resources */}
                                        {group.resources.length > 0 && (
                                            <div className="mb-6 space-y-4">
                                                {group.resources.map((resource, idx) => (
                                                    <div key={idx}>
                                                        {resource.type === 'audio' && resource.url && (
                                                            <audio controls className="w-full">
                                                                <source src={resource.url} />
                                                            </audio>
                                                        )}
                                                        {resource.type === 'image' && resource.url && (
                                                            <img
                                                                src={resource.url}
                                                                alt="Question resource"
                                                                className="rounded max-w-full"
                                                            />
                                                        )}
                                                        {resource.type === 'text' && resource.content && (
                                                            <div className="p-4 bg-gray-50 rounded border">
                                                                <p className="whitespace-pre-wrap">{resource.content}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Questions in Group */}
                                        <div className="space-y-6">
                                            {group.questions.map((q, qIdx) => (
                                                <div
                                                    key={q._id}
                                                    className={qIdx > 0 ? 'border-t pt-6' : ''}
                                                >
                                                    <h4 className="font-bold mb-3">
                                                        Question {q.question_number}
                                                    </h4>
                                                    {q.text && <p className="mb-3">{q.text}</p>}

                                                    <div className="space-y-2">
                                                        {q.options.map((option, idx) => {
                                                            const optionLetter = String.fromCharCode(65 + idx);
                                                            const isSelected = userAnswers[q._id] === optionLetter;
                                                            return (
                                                                <button
                                                                    key={idx}
                                                                    onClick={() => setAnswer(q._id, optionLetter)}
                                                                    className={`w-full text-left p-3 rounded border-2 transition ${isSelected
                                                                        ? 'border-blue-600 bg-blue-50'
                                                                        : 'border-gray-200 hover:border-gray-300'
                                                                        }`}
                                                                >
                                                                    <span className="font-bold mr-2">({optionLetter})</span>
                                                                    {option}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT: Answer Sheet */}
                <div className="w-80 bg-white border-l p-6 overflow-y-auto">
                    <h3 className="font-bold text-lg mb-4">Answer Sheet</h3>

                    {/* Bubble Grid */}
                    <div className="grid grid-cols-5 gap-2 mb-6">
                        {flatQuestions.map((item, idx) => {
                            const isAnswered = !!userAnswers[item.questionId];
                            return (
                                <button
                                    key={item.questionId}
                                    onClick={() => {
                                        setActivePart(item.partNumber);
                                    }}
                                    className={`h-10 w-10 rounded-full border-2 font-bold text-sm transition ${isAnswered
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                                        }`}
                                    title={`Question ${item.questionNumber}`}
                                >
                                    {item.questionNumber}
                                </button>
                            );
                        })}
                    </div>

                    {/* Submit Button */}
                    <Button
                        onClick={handleSubmit}
                        className="w-full bg-green-600 hover:bg-green-700"
                        size="lg"
                    >
                        Submit Exam
                    </Button>

                    {answeredCount < flatQuestions.length && (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded flex items-start gap-2">
                            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-yellow-800">
                                {flatQuestions.length - answeredCount} questions unanswered
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
