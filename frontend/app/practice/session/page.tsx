'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, ArrowRight, Flag, Volume2, RotateCcw } from 'lucide-react';
import AudioPlayer from '../../../../components/AudioPlayer';

export default function PracticeSession() {
    const router = useRouter();
    const [config, setConfig] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isChecked, setIsChecked] = useState(false);
    const [score, setScore] = useState(0);
    const [sessionEnded, setSessionEnded] = useState(false);

    // Time Attack State
    const [timeLeft, setTimeLeft] = useState(60); // 60s per question logic or global

    useEffect(() => {
        // Load config
        const storedConfig = localStorage.getItem('practiceConfig');
        if (!storedConfig) {
            router.push('/practice/setup');
            return;
        }
        const parsedConfig = JSON.parse(storedConfig);
        setConfig(parsedConfig);

        // Fetch Questions
        const fetchQuestions = async () => {
            try {
                // Ensure parts is array
                const partsParam = JSON.stringify(parsedConfig.parts);
                const res = await fetch(`http://localhost:5000/api/practice/generate?parts=${partsParam}&limit=${parsedConfig.limit}&mode=${parsedConfig.mode}`);
                const data = await res.json();

                if (data.success) {
                    // Flatten groups if any for easier linear navigation? 
                    // Or keep structure. For Practice Mode simplicity, let's FLATTEN everything into a linear queue of "Items"
                    // If an item is a GROUP, we might treat it as a sequence of Questions with shared context.
                    // BUT for MVP: Let's assume the API returns things we can iterate. 
                    // If type == 'group', we should expand it into N questions with attached context. 

                    let flatList = [];
                    data.data.forEach(item => {
                        if (item.type === 'single') {
                            flatList.push(item);
                        } else if (item.type === 'group') {
                            // Attach group content to each child question
                            item.questions.forEach(q => {
                                flatList.push({
                                    ...q,
                                    group_content: item.group_content,
                                    type: 'grouped_child'
                                });
                            });
                        }
                    });

                    // Limit again just in case group expansion exceeded limit? No, let user do more.
                    setQuestions(flatList);
                }
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };

        fetchQuestions();
    }, []);

    // Timer Logic for Time Attack
    useEffect(() => {
        if (!config || config.mode !== 'time_attack' || sessionEnded || loading) return;

        // Reset timer on new question? OR Global timer? 
        // Let's do Per-Question Timer for "Drill" feel.
        setTimeLeft(60);

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    // Time up for this question!
                    // Auto-check if not checked, or mark wrong
                    // handleCheckAnswer(true); // Auto-fail
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [currentIndex, config, sessionEnded, loading]);


    const handleOptionSelect = (opt) => {
        if (isChecked) return;
        setSelectedOption(opt);
    };

    const handleCheckAnswer = () => {
        if (!selectedOption) return; // Must select something

        setIsChecked(true);
        const currentQ = questions[currentIndex];

        if (selectedOption === currentQ.correct_answer) {
            setScore(prev => prev + 1);
            // Play success sound?
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setSelectedOption(null);
            setIsChecked(false);
            setTimeLeft(60);
        } else {
            setSessionEnded(true);
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-gray-50 flex-col gap-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 animate-pulse font-medium">Generating your custom session...</p>
        </div>
    );

    if (questions.length === 0) return (
        <div className="h-screen flex items-center justify-center">
            <div className="text-center">
                <p>No questions found for this configuration.</p>
                <Button onClick={() => router.push('/practice/setup')} className="mt-4">Back to Setup</Button>
            </div>
        </div>
    );

    // --- REPORT CARD ---
    if (sessionEnded) {
        const accuracy = Math.round((score / questions.length) * 100);
        let feedback = "Good effort!";
        if (accuracy > 90) feedback = "Outstanding Master!";
        else if (accuracy > 70) feedback = "Great job!";
        else if (accuracy < 50) feedback = "keep practicing!";

        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center space-y-6">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-lg text-white font-extrabold text-3xl">
                        {score}/{questions.length}
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{feedback}</h2>
                        <p className="text-gray-500 mt-1">Practice Session Complete</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-left">
                        <div className="bg-gray-50 p-4 rounded-xl border">
                            <span className="text-xs text-gray-400 uppercase font-bold">Accuracy</span>
                            <div className="text-2xl font-bold text-blue-600">{accuracy}%</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border">
                            <span className="text-xs text-gray-400 uppercase font-bold">Questions</span>
                            <div className="text-2xl font-bold text-gray-700">{questions.length}</div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button className="flex-1" variant="outline" onClick={() => router.push('/dashboard')}>Dashboard</Button>
                        <Button className="flex-1" onClick={() => window.location.reload()}>Retry Same Set</Button>
                    </div>
                </div>
            </div>
        )
    }

    // --- GAMEPLAY UI ---
    const currentQ = questions[currentIndex];
    const progress = ((currentIndex) / questions.length) * 100;
    const isSingle = !currentQ.group_content;

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
            {/* TOP BAR */}
            <div className="bg-white px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-10 w-full">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.push('/practice/setup')}>
                        <ArrowRight className="rotate-180 text-gray-500" />
                    </Button>
                    <div>
                        <h2 className="font-bold text-gray-800">Practice Session</h2>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Q{currentIndex + 1} of {questions.length}</span>
                            {config?.mode === 'time_attack' && (
                                <span className={`font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-blue-600'}`}>
                                    ⏳ {timeLeft}s
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="w-1/3 max-w-xs">
                    <Progress value={progress} className="h-2" />
                </div>
            </div>

            <div className="max-w-5xl mx-auto w-full p-4 md:p-8 flex-1 flex flex-col md:flex-row gap-8">

                {/* LEFT: CONTEXT (For Groups) */}
                {currentQ.group_content && (
                    <div className="w-full md:w-1/2 bg-white rounded-xl shadow-sm border p-6 h-fit">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 block">Refer to this content</span>
                        {currentQ.group_content.text && (
                            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap font-serif leading-relaxed bg-orange-50/50 p-4 rounded border border-orange-100">
                                {currentQ.group_content.text}
                            </div>
                        )}
                        {currentQ.group_content.image && (
                            <img src={currentQ.group_content.image} className="rounded-lg w-full mb-4" />
                        )}
                        {currentQ.group_content.audio && (
                            <div className="mt-4">
                                <AudioPlayer src={currentQ.group_content.audio} />
                            </div>
                        )}
                    </div>
                )}

                {/* MAIN: QUESTION CARD */}
                <div className={`w-full flex flex-col gap-6 ${currentQ.group_content ? 'md:w-1/2' : 'max-w-3xl mx-auto'}`}>

                    <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
                        {/* Question Content */}
                        <div className="p-8 pb-4">
                            {currentQ.image && (
                                <img src={currentQ.image} className="rounded-lg max-h-64 object-contain mb-6 mx-auto border" />
                            )}
                            {currentQ.audio && (
                                <div className="mb-6 bg-gray-50 p-3 rounded-lg border">
                                    <AudioPlayer src={currentQ.audio} />
                                </div>
                            )}
                            {currentQ.text && (
                                <h3 className="text-xl font-medium text-gray-900 leading-snug">{currentQ.text}</h3>
                            )}
                        </div>

                        {/* Options */}
                        <div className="p-8 pt-2 space-y-3">
                            {(currentQ.options || ['A', 'B', 'C', 'D']).map((opt, idx) => {
                                const label = String.fromCharCode(65 + idx);
                                const isSelected = selectedOption === label;

                                // COLOR LOGIC
                                let containerClass = "border-gray-200 hover:bg-gray-50 hover:border-gray-300";
                                let textClass = "text-gray-700";
                                let markerClass = "bg-gray-100 text-gray-500";

                                if (isChecked) {
                                    // REVEAL MODE
                                    if (label === currentQ.correct_answer) {
                                        // THIS IS CORRECT
                                        containerClass = "border-green-500 bg-green-50 ring-1 ring-green-500";
                                        textClass = "text-green-900 font-medium";
                                        markerClass = "bg-green-500 text-white";
                                    } else if (isSelected) {
                                        // THIS WAS WRONG SELECTION
                                        containerClass = "border-red-300 bg-red-50";
                                        textClass = "text-red-900";
                                        markerClass = "bg-red-500 text-white";
                                    } else {
                                        // UNSELECTED IRRELEVANT
                                        containerClass = "opacity-50 border-gray-100";
                                    }
                                } else {
                                    // SELECTION MODE
                                    if (isSelected) {
                                        containerClass = "border-blue-600 bg-blue-50 ring-1 ring-blue-500 shadow-md";
                                        textClass = "text-blue-900 font-medium";
                                        markerClass = "bg-blue-600 text-white";
                                    }
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleOptionSelect(label)}
                                        disabled={isChecked}
                                        className={`w-full flex items-center text-left p-4 rounded-xl border-2 transition-all duration-200 group ${containerClass}`}
                                    >
                                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mr-4 transition-colors ${markerClass}`}>
                                            {label}
                                        </span>
                                        <span className={`flex-1 ${textClass}`}>{opt}</span>

                                        {isChecked && label === currentQ.correct_answer && <CheckCircle className="text-green-600 w-5 h-5 ml-2" />}
                                        {isChecked && isSelected && label !== currentQ.correct_answer && <XCircle className="text-red-500 w-5 h-5 ml-2" />}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Footer / Actions */}
                        <div className="bg-gray-50 p-4 border-t flex justify-end">
                            {!isChecked ? (
                                <Button
                                    size="lg"
                                    onClick={handleCheckAnswer}
                                    disabled={!selectedOption}
                                    className="w-full md:w-auto font-bold shadow-lg"
                                >
                                    Check Answer
                                </Button>
                            ) : (
                                <Button size="lg" onClick={handleNext} className="w-full md:w-auto bg-gray-800 hover:bg-gray-900 animate-pulse-once">
                                    Next Question <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Explanation Panel */}
                    {isChecked && (
                        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 animate-in slide-in-from-top-4 fade-in">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="bg-blue-100 text-blue-700 p-1 rounded">
                                    <Volume2 size={16} />
                                </span>
                                <h4 className="font-bold text-blue-900">Explanation</h4>
                            </div>
                            <p className="text-gray-700 leading-relaxed text-sm">
                                {currentQ.explanation || "No detailed explanation provided for this question."}
                            </p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
