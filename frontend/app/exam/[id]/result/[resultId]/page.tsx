'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle, XCircle, AlertCircle, ArrowLeft, RotateCcw, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import AudioPlayer from '../../../../../components/AudioPlayer';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function ExamResultPage() {
    const params = useParams(); // { id, resultId }
    const router = useRouter();
    const [resultData, setResultData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedExplanations, setExpandedExplanations] = useState({});

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')).token : null;
                const res = await fetch(`http://localhost:5000/api/exams/results/${params.resultId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (!res.ok) throw new Error("Failed to load result");
                const data = await res.json();
                setResultData(data.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.message);
                setLoading(false);
            }
        };

        if (params.resultId) {
            fetchResult();
        }
    }, [params.resultId]);

    const toggleExplanation = (qId) => {
        setExpandedExplanations(prev => ({
            ...prev,
            [qId]: !prev[qId]
        }));
    };

    const scrollToQuestion = (qNum) => {
        const el = document.getElementById(`q-${qNum}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Analyzing Performance...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="p-8 text-center">
            <h1 className="text-2xl font-bold text-red-600">Error</h1>
            <p className="text-gray-600 mt-2">{error}</p>
            <Button onClick={() => router.push('/dashboard')} className="mt-4">Back to Dashboard</Button>
        </div>
    );

    const { exam_id: exam, user_answers, score_listening, score_reading, total_score, correct_count_listening, correct_count_reading } = resultData;

    // Flatten questions for navigation
    const allQuestions = [];
    exam.parts.forEach(p => {
        if (p.type === 'single') allQuestions.push(...p.questions);
        else p.groups.forEach(g => allQuestions.push(...g.questions));
    });
    allQuestions.sort((a, b) => a.question_number - b.question_number);

    const totalQuestions = allQuestions.length;
    const totalCorrect = correct_count_listening + correct_count_reading;

    return (
        <div className="min-h-screen bg-gray-50 font-sans flex flex-col md:flex-row">

            {/* LEFT PANEL: CONTENT REVIEW */}
            <div className="flex-1 h-screen overflow-y-auto custom-scrollbar relative order-2 md:order-1">

                {/* Result Header (Mobile Only) */}
                <div className="md:hidden p-6 bg-white border-b mb-4">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Result: {total_score}/990</h1>
                    <Button onClick={() => router.push('/dashboard')} size="sm" variant="outline">Exit</Button>
                </div>

                <div className="p-4 md:p-8 space-y-8 pb-32">
                    {exam.parts.map((part) => (
                        <div key={part.part_number} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100">
                                <h2 className="text-lg font-semibold text-indigo-800">{part.title}</h2>
                            </div>

                            <div className="p-6 space-y-8">
                                {/* SINGLE QUESTIONS */}
                                {part.type === 'single' && part.questions.map((q) => (
                                    <QuestionReviewItem
                                        key={q._id}
                                        question={q}
                                        userAnswer={user_answers[q._id]}
                                        isExpanded={expandedExplanations[q._id]}
                                        onToggle={() => toggleExplanation(q._id)}
                                    />
                                ))}

                                {/* GROUPED QUESTIONS */}
                                {part.type === 'grouped' && part.groups.map((group, gIdx) => (
                                    <div key={gIdx} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                                        <div className="mb-6 border-b border-gray-200 pb-4">
                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Refer to the following content:</h3>
                                            {group.group_content?.audio && <AudioPlayer src={group.group_content.audio} />}
                                            {group.group_content?.image && <img src={group.group_content.image} className="max-w-full rounded mb-3" />}
                                            {group.group_content?.text && (
                                                <div className="bg-white p-4 rounded border text-gray-800 leading-relaxed font-serif whitespace-pre-wrap">
                                                    {group.group_content.text}
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-8">
                                            {group.questions.map((q) => (
                                                <QuestionReviewItem
                                                    key={q._id}
                                                    question={q}
                                                    userAnswer={user_answers[q._id]}
                                                    isExpanded={expandedExplanations[q._id]}
                                                    onToggle={() => toggleExplanation(q._id)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT PANEL: SCORECARD & NAVIGATOR */}
            <div className="w-full md:w-96 flex-shrink-0 bg-white border-l border-gray-200 shadow-xl flex flex-col h-screen z-10 order-1 md:order-2">
                {/* Score Card */}
                <div className="p-6 bg-gradient-to-br from-indigo-900 to-blue-900 text-white shadow-md">
                    <div className="text-center mb-6">
                        <p className="text-indigo-200 text-sm font-medium uppercase tracking-widest mb-1">Total Score</p>
                        <h1 className="text-6xl font-extrabold tracking-tighter text-white drop-shadow-lg">{total_score}</h1>
                        <div className="mt-2 inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
                            <span>Accuracy: {Math.round((totalCorrect / totalQuestions) * 100)}%</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white/10 rounded-lg p-3 text-center backdrop-blur-sm">
                            <span className="block text-indigo-300 text-xs uppercase font-bold">Listening</span>
                            <span className="text-2xl font-bold">{score_listening}</span>
                            <span className="text-xs text-indigo-200 block">/ 495</span>
                        </div>
                        <div className="bg-white/10 rounded-lg p-3 text-center backdrop-blur-sm">
                            <span className="block text-indigo-300 text-xs uppercase font-bold">Reading</span>
                            <span className="text-2xl font-bold">{score_reading}</span>
                            <span className="text-xs text-indigo-200 block">/ 495</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button onClick={() => router.push('/dashboard')} className="flex-1 bg-white text-indigo-900 hover:bg-gray-100 font-bold border-none">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Dashboard
                        </Button>
                        <Button onClick={() => router.push(`/exam/${exam._id}`)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white border-none">
                            <RotateCcw className="mr-2 h-4 w-4" /> Retake
                        </Button>
                    </div>
                </div>

                {/* Question Navigator */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-gray-50">
                    <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <BookOpen size={16} /> Question Review
                    </h3>
                    <div className="grid grid-cols-5 gap-2">
                        {allQuestions.map((q) => {
                            const uAns = user_answers[q._id];
                            const isCorrect = uAns === q.correct_answer;
                            const isSkipped = !uAns;

                            let bgClass = "bg-white border-gray-200 text-gray-500 hover:border-gray-400";
                            if (isCorrect) bgClass = "bg-green-500 text-white border-green-600";
                            else if (isSkipped) bgClass = "bg-gray-200 text-gray-400 border-gray-300";
                            else bgClass = "bg-red-500 text-white border-red-600";

                            return (
                                <button
                                    key={q.question_number}
                                    onClick={() => scrollToQuestion(q.question_number)}
                                    className={`w-full aspect-square flex flex-col items-center justify-center rounded transition-all text-xs font-bold border ${bgClass}`}
                                >
                                    {q.question_number}
                                </button>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="mt-6 flex flex-wrap gap-3 text-xs text-gray-600 justify-center">
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded"></div> Correct</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded"></div> Incorrect</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-gray-200 rounded"></div> Skipped</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- SUB-COMPONENT: SINGLE QUESTION ITEM WITH REVIEW LOGIC ---
const QuestionReviewItem = ({ question, userAnswer, isExpanded, onToggle }) => {
    const { _id, question_number, text, image, audio, options, correct_answer, explanation } = question;
    const isCorrect = userAnswer === correct_answer;

    return (
        <div id={`q-${question_number}`} className="flex gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200">
            <div className="flex-shrink-0">
                <span className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {question_number}
                </span>
            </div>

            <div className="flex-1 space-y-4">
                {image && (
                    <div className="max-w-md bg-gray-100 rounded-lg overflow-hidden border">
                        <img src={image} alt="Question" className="w-full h-auto object-cover" />
                    </div>
                )}
                {audio && <AudioPlayer src={audio} />}
                {text && <p className="text-gray-900 font-medium text-lg">{text}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                    {(options || ['A', 'B', 'C', 'D']).map((opt, idx) => {
                        const label = String.fromCharCode(65 + idx);
                        // Styling Logic:
                        // 1. If this option is Correct -> Green Border & Text (Always show)
                        // 2. If this option is User's Choice AND Wrong -> Red Background
                        // 3. Else -> Gray

                        const isThisCorrect = label === correct_answer;
                        const isThisUserSelected = userAnswer === label;

                        let cardClass = "bg-white border-gray-200 text-gray-700 opacity-70"; // Default dimmed

                        // Highlight Logic
                        if (isThisCorrect) {
                            cardClass = "bg-green-50 border-green-500 ring-1 ring-green-500 text-green-800 font-medium opacity-100";
                        }
                        else if (isThisUserSelected) {
                            // User picked this, but it's not correct (since isThisCorrect checked above)
                            cardClass = "bg-red-50 border-red-500 text-red-800 opacity-100";
                        }

                        return (
                            <div key={idx} className={`relative flex items-center p-3 rounded-lg border transition-all ${cardClass}`}>
                                <span className={`font-bold mr-2 w-6 ${isThisCorrect ? 'text-green-700' : (isThisUserSelected ? 'text-red-700' : 'text-gray-400')}`}>
                                    {label}.
                                </span>
                                <span>{opt}</span>

                                {isThisCorrect && <CheckCircle className="ml-auto w-5 h-5 text-green-600" />}
                                {isThisUserSelected && !isThisCorrect && <XCircle className="ml-auto w-5 h-5 text-red-600" />}
                            </div>
                        );
                    })}
                </div>

                {/* Explanation Toggle */}
                <div className="pt-2">
                    <button
                        onClick={onToggle}
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        {isExpanded ? "Hide Explanation" : "Show Explanation"}
                    </button>

                    {isExpanded && (
                        <div className="mt-3 p-4 bg-blue-50/50 rounded-lg border border-blue-100 text-sm text-gray-800 animate-accordion-down">
                            <h4 className="font-bold text-blue-800 mb-1 flex items-center gap-2">
                                <AlertCircle size={14} /> Explanation
                            </h4>
                            <p className="whitespace-pre-line leading-relaxed">
                                {explanation || "No detailed explanation available for this question."}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
