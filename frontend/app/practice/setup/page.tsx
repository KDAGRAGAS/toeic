'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox"; // We need to create/import this
import { Slider } from "@/components/ui/slider";
import { Brain, Clock, Zap, Target } from "lucide-react";

export default function PracticeSetup() {
    const router = useRouter();
    const [selectedParts, setSelectedParts] = useState([5]);
    const [questionCount, setQuestionCount] = useState(10);
    const [isTimeAttack, setIsTimeAttack] = useState(false);

    // Parts Configuration
    const PARTS = [
        { id: 1, title: 'Part 1: Photographs', desc: 'Listening - Image Description' },
        { id: 2, title: 'Part 2: Q&A', desc: 'Listening - Question Response' },
        { id: 3, title: 'Part 3: Conversations', desc: 'Listening - Short Convo' },
        { id: 4, title: 'Part 4: Talks', desc: 'Listening - Short Talks' },
        { id: 5, title: 'Part 5: Sentences', desc: 'Reading - Incomplete Sentences' },
        { id: 6, title: 'Part 6: Completion', desc: 'Reading - Text Completion' },
        { id: 7, title: 'Part 7: Comprehesion', desc: 'Reading - Reading Passages' },
    ];

    const handleTogglePart = (id) => {
        setSelectedParts(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        );
    };

    const handleStart = () => {
        if (selectedParts.length === 0) {
            alert("Please select at least one part!");
            return;
        }

        // Save config to LocalStorage to pass to session
        const config = {
            parts: selectedParts,
            limit: questionCount,
            mode: isTimeAttack ? 'time_attack' : 'standard'
        };
        localStorage.setItem('practiceConfig', JSON.stringify(config));

        router.push('/practice/session');
    };

    return (
        <div className="container mx-auto max-w-4xl p-8 py-12">
            <header className="mb-10 text-center">
                <h1 className="text-4xl font-extrabold text-blue-900 mb-3 flex items-center justify-center gap-3">
                    <Brain className="w-10 h-10 text-blue-600" /> Rapid Practice
                </h1>
                <p className="text-gray-600 text-lg">Customize your drills. Focus on weakness. Master the TOEIC.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* LEFT: PART SELECTOR */}
                <Card className="lg:col-span-2 border-none shadow-xl bg-white/80 backdrop-blur">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Target className="w-5 h-5 text-indigo-600" /> Select Target Parts
                        </CardTitle>
                        <CardDescription>Choose specific sections you want to improve.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {PARTS.map(part => {
                                const isSelected = selectedParts.includes(part.id);
                                return (
                                    <div
                                        key={part.id}
                                        onClick={() => handleTogglePart(part.id)}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                                                ? 'border-blue-600 bg-blue-50/50 shadow-md ring-1 ring-blue-500'
                                                : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center mt-1 bg-white ${isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                                                {isSelected && <span className="text-xs">✓</span>}
                                            </div>
                                            <div>
                                                <h4 className={`font-bold ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>{part.title}</h4>
                                                <p className="text-xs text-gray-400 mt-1 font-medium">{part.desc}</p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* RIGHT: CONFIG */}
                <div className="space-y-6">
                    {/* Mode Selection */}
                    <Card className={`border-2 transition-all cursor-pointer ${!isTimeAttack ? 'border-green-500 bg-green-50/30' : 'border-gray-100 opacity-60'}`} onClick={() => setIsTimeAttack(false)}>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-green-100 text-green-700 rounded-full">
                                <Brain size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Standard Mode</h3>
                                <p className="text-xs text-gray-500">Instant feedback, learn at your pace.</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className={`border-2 transition-all cursor-pointer ${isTimeAttack ? 'border-red-500 bg-red-50/30' : 'border-gray-100 opacity-60'}`} onClick={() => setIsTimeAttack(true)}>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-red-100 text-red-700 rounded-full">
                                <Clock size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Time Attack</h3>
                                <p className="text-xs text-gray-500">Race against the clock. 60s per question.</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Question Count */}
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Session Length</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-4 text-center">
                                <span className="text-3xl font-bold text-blue-600">{questionCount}</span>
                                <span className="text-gray-400 text-sm ml-2">Questions</span>
                            </div>
                            <Slider
                                value={[questionCount]}
                                onValueChange={(val) => setQuestionCount(val[0])}
                                min={5}
                                max={50}
                                step={5}
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-2 font-mono">
                                <span>5 Questions</span>
                                <span>50 Questions</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Button className="w-full text-lg py-6 bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg hover:shadow-xl transition-all" onClick={handleStart}>
                        Start Session Now <Zap className="ml-2 w-4 h-4 fill-white" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
