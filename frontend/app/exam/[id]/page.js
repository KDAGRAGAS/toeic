'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Clock, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';
import useExamTimer from '../../../hooks/useExamTimer';
import AudioPlayer from '../../../components/AudioPlayer';

export default function ExamPage() {
    const params = useParams();
    const router = useRouter();
    const examId = params.id;

    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userAnswers, setUserAnswers] = useState({});
    const [currentPart, setCurrentPart] = useState(1);

    // -- 1. Data Fetching --
    useEffect(() => {
        const fetchExam = async () => {
            try {
                setLoading(true);
                // Simulator for demo purposes:
                // If you have a real backend, uncomment the fetch lines below
                // const res = await fetch(`http://localhost:5000/api/exams/${examId}`);
                // const data = await res.json();
                // setExam(data);

                // Mock Data Fallback
                setTimeout(() => {
                    setExam({
                        title: "TOEIC Full Simulation Test 1",
                        parts: [
                            {
                                part_number: 1, title: "Part 1: Photographs", type: 'single', questions: [
                                    { _id: "q1", question_number: 1, text: "Look at the picture marked Number 1 in your test book.", image: "https://via.placeholder.com/600x400", options: ["A", "B", "C", "D"] },
                                    { _id: "q2", question_number: 2, text: "Look at the picture marked Number 2 in your test book.", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", options: ["A", "B", "C", "D"] }
                                ]
                            },
                            {
                                part_number: 3, title: "Part 3: Conversations", type: 'grouped', groups: [
                                    {
                                        group_content: { audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" }, questions: [
                                            { _id: "q32", question_number: 32, text: "Where does the conversation take place?", options: ["A", "B", "C", "D"] },
                                            { _id: "q33", question_number: 33, text: "What imply about the man?", options: ["A", "B", "C", "D"] }
                                        ]
                                    }
                                ]
                            }
                        ]
                    });
                    setLoading(false);
                }, 1000);

            } catch (err) {
                console.error("Failed to fetch exam", err);
                setLoading(false);
            }
        };

        if (examId) {
            fetchExam();
        }
    }, [examId]);

    // -- 2. Timer Logic --
    const handleTimeUp = () => {
        alert("Time is up! Submitting exam...");
        handleSubmit();
    };

    const { timeLeft, formatTime } = useExamTimer(examId, 7200, handleTimeUp);

    // -- 3. Event Handlers --
    const handleOptionSelect = (qId, option) => {
        setUserAnswers(prev => ({
            ...prev,
            [qId]: option
        }));
    };

    const scrollToQuestion = (qNum) => {
        const el = document.getElementById(`q-${qNum}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const handleSubmit = async () => {
        const confirmSubmit = confirm("Are you sure you want to submit?");
        if (!confirmSubmit) return;
        console.log("Submitting Answers:", userAnswers);
    };

    // -- 4. Render Loading/Error --
    if (loading || !exam) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading Exam Environment...</p>
                </div>
            </div>
        );
    }

    // Helper to flatten questions
    const getAllQuestions = () => {
        if (!exam) return [];
        let allQ = [];
        exam.parts.forEach(p => {
            if (p.type === 'single') {
                allQ = [...allQ, ...p.questions];
            } else {
                p.groups.forEach(g => {
                    allQ = [...allQ, ...g.questions];
                });
            }
        });
        return allQ.sort((a, b) => a.question_number - b.question_number);
    };

    const allQuestions = getAllQuestions();

    return (
        <div className="flex h-screen w-full bg-gray-50 overflow-hidden font-sans">
            {/* LEFT PANEL */}
            <div className="flex-1 h-full overflow-y-auto p-6 md:p-8 custom-scrollbar relative">
                <header className="mb-8 border-b pb-4">
                    <h1 className="text-2xl font-bold text-gray-800">{exam.title}</h1>
                    <p className="text-gray-500 text-sm mt-1">Attempting Real Test Mode • No Seeks Allowed</p>
                </header>

                {/* GLOBAL LISTENING PLAYER */}
                {exam.listening_audio && (
                    <div className="sticky top-0 z-20 bg-indigo-900 text-white p-4 rounded-xl shadow-lg mb-8 ring-1 ring-indigo-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-700 rounded-full animate-pulse">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Listening Section (Parts 1-4)</h3>
                                <p className="text-xs text-indigo-200">Audio plays continuously for 45 minutes</p>
                            </div>
                        </div>
                        <AudioPlayer src={exam.listening_audio} isRealTestMode={true} />
                    </div>
                )}

                <div className="space-y-12 pb-20">
                    {exam.parts.map((part) => (
                        <div key={part.part_number} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100">
                                <h2 className="text-lg font-semibold text-indigo-800">{part.title}</h2>
                                {part.directions && <p className="text-sm text-indigo-600 mt-1">{part.directions}</p>}
                            </div>

                            <div className="p-6 space-y-8">
                                {/* SINGLE QUESTIONS */}
                                {part.type === 'single' && part.questions.map((q) => (
                                    <div id={`q-${q.question_number}`} key={q._id} className="relative pl-0 md:pl-4">
                                        <div className="flex gap-4">
                                            <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-800 text-white rounded-full font-bold text-sm">
                                                {q.question_number}
                                            </span>
                                            <div className="flex-1 space-y-4">
                                                {q.image && (
                                                    <div className="max-w-md bg-gray-200 rounded-lg overflow-hidden border">
                                                        <img src={q.image} alt="Question" className="w-full h-auto object-cover" />
                                                    </div>
                                                )}
                                                {q.audio && <AudioPlayer src={q.audio} isRealTestMode={true} />}
                                                {q.text && <p className="text-gray-800 font-medium text-lg">{q.text}</p>}

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                                                    {(q.options || ['A', 'B', 'C', 'D']).map((opt, idx) => {
                                                        const label = String.fromCharCode(65 + idx);
                                                        const isSelected = userAnswers[q._id] === label;
                                                        return (
                                                            <button
                                                                key={idx}
                                                                onClick={() => handleOptionSelect(q._id, label)}
                                                                className={`text-left px-4 py-3 rounded-lg border transition-all ${isSelected
                                                                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                                                                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                                                    }`}
                                                            >
                                                                <span className="font-bold text-blue-600 mr-2">{label}.</span>
                                                                <span className="text-gray-700">{opt}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* GROUPED QUESTIONS */}
                                {part.type === 'grouped' && part.groups.map((group, gIdx) => (
                                    <div key={gIdx} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                                        <div className="mb-6 border-b border-gray-200 pb-4">
                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Refer to the following content:</h3>
                                            {group.group_content?.audio && <AudioPlayer src={group.group_content.audio} isRealTestMode={true} />}
                                            {group.group_content?.image && <img src={group.group_content.image} className="max-w-full rounded mb-3" />}
                                            {group.group_content?.text && (
                                                <div className="bg-white p-4 rounded border text-gray-800 leading-relaxed font-serif">
                                                    {group.group_content.text}
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-8">
                                            {group.questions.map((q) => (
                                                <div id={`q-${q.question_number}`} key={q._id}>
                                                    <div className="flex gap-3 items-start">
                                                        <div className="mt-1 w-6 h-6 flex items-center justify-center bg-gray-700 text-white rounded text-xs font-bold">
                                                            {q.question_number}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="font-medium text-gray-900 mb-3">{q.text}</p>
                                                            <div className="space-y-2">
                                                                {(q.options || ['A', 'B', 'C', 'D']).map((opt, idx) => {
                                                                    const label = String.fromCharCode(65 + idx);
                                                                    const isSelected = userAnswers[q._id] === label;
                                                                    return (
                                                                        <label key={idx} className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${isSelected ? 'bg-blue-100' : 'hover:bg-gray-200'}`}>
                                                                            <input
                                                                                type="radio"
                                                                                name={`q-${q._id}`}
                                                                                value={label}
                                                                                checked={isSelected}
                                                                                onChange={() => handleOptionSelect(q._id, label)}
                                                                                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                                                            />
                                                                            <span className="text-gray-700">
                                                                                <span className="font-bold mr-1">({label})</span> {opt}
                                                                            </span>
                                                                        </label>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div className="w-80 flex-shrink-0 bg-white border-l border-gray-200 shadow-xl flex flex-col h-full z-10">
                <div className="p-6 bg-gray-900 text-white shadow-md">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Time Remaining</span>
                        <Clock size={16} className="text-blue-400" />
                    </div>
                    <div className="text-4xl font-mono font-bold tracking-tight text-center">
                        {formatTime(timeLeft)}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <BookOpen size={16} /> Answer Sheet
                    </h3>
                    <div className="grid grid-cols-5 gap-2">
                        {allQuestions.map((q) => {
                            const isAnswered = !!userAnswers[q._id];
                            return (
                                <button
                                    key={q.question_number}
                                    onClick={() => scrollToQuestion(q.question_number)}
                                    className={`w-full aspect-square flex flex-col items-center justify-center rounded transition-all text-xs font-medium border
                                  ${isAnswered
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-blue-400 hover:text-blue-500'
                                        }`}
                                >
                                    {q.question_number}
                                    {isAnswered && <CheckCircle size={10} className="mt-1 opacity-50" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                        <span>Answered: {Object.keys(userAnswers).length} / {allQuestions.length}</span>
                        <span className="text-orange-500">{allQuestions.length - Object.keys(userAnswers).length} Left</span>
                    </div>
                    <button
                        onClick={handleSubmit}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all text-sm uppercase tracking-wide"
                    >
                        Submit Exam
                    </button>
                </div>
            </div>
        </div>
    );
}
