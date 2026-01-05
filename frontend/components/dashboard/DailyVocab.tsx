'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, RotateCcw } from 'lucide-react';

const vocabList = [
    {
        word: "Accommodate",
        pronunciation: "/əˈkɒmədeɪt/",
        meaning: "To provide lodging or sufficient space for",
        example: "The hotel can accommodate up to 500 guests."
    },
    {
        word: "Preliminary",
        pronunciation: "/prɪˈlɪmɪnəri/",
        meaning: "Denoting an action or event preceding or done in preparation for something",
        example: "The preliminary results show a positive trend."
    },
    {
        word: "Substantial",
        pronunciation: "/səbˈstænʃəl/",
        meaning: "Of considerable importance, size, or worth",
        example: "We made substantial progress this quarter."
    },
    {
        word: "Implement",
        pronunciation: "/ˈɪmplɪment/",
        meaning: "Put (a decision, plan, agreement, etc.) into effect",
        example: "The company will implement the new policy next month."
    }
];

export function DailyVocab() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const currentVocab = vocabList[currentIndex];

    const handleNext = () => {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % vocabList.length);
    };

    return (
        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-purple-700">
                    <span className="flex items-center gap-2">
                        📚 Word of the Day
                    </span>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={handleNext}
                        className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-100"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div
                    className={`relative h-48 cursor-pointer transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}
                    onClick={() => setIsFlipped(!isFlipped)}
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {/* Front */}
                    <div className={`absolute inset-0 backface-hidden ${isFlipped ? 'hidden' : 'block'}`}>
                        <div className="h-full flex flex-col items-center justify-center text-center p-4 bg-white rounded-lg border-2 border-purple-200">
                            <h3 className="text-3xl font-bold text-purple-900 mb-2">{currentVocab.word}</h3>
                            <div className="flex items-center gap-2 text-purple-600">
                                <Volume2 className="h-4 w-4" />
                                <span className="text-sm font-mono">{currentVocab.pronunciation}</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-4">Click to reveal meaning</p>
                        </div>
                    </div>

                    {/* Back */}
                    <div className={`absolute inset-0 backface-hidden ${isFlipped ? 'block' : 'hidden'}`}>
                        <div className="h-full flex flex-col justify-center p-4 bg-purple-100 rounded-lg border-2 border-purple-300">
                            <p className="text-sm font-semibold text-purple-900 mb-2">{currentVocab.meaning}</p>
                            <p className="text-xs text-purple-700 italic">"{currentVocab.example}"</p>
                            <p className="text-xs text-gray-500 mt-4 text-center">Click to flip back</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
