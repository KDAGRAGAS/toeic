'use client';

import React, { useState } from 'react';
import { Plus, Save, Trash2, Image as ImageIcon, Music } from 'lucide-react';

export default function ManualExamBuilder() {
    const [examMeta, setExamMeta] = useState({ title: '', duration: 120 });
    // Structure: Array of { partNum, questions: [] } for simplicity in this MVP
    // Ideally this should mimic the full schema, but we'll focus on a lightweight creator
    const [parts, setParts] = useState([
        { id: 1, name: 'Part 1', questions: [] },
        { id: 2, name: 'Part 2', questions: [] },
        { id: 3, name: 'Part 3', questions: [] },
        { id: 4, name: 'Part 4', questions: [] },
        { id: 5, name: 'Part 5', questions: [] },
        { id: 6, name: 'Part 6', questions: [] },
        { id: 7, name: 'Part 7', questions: [] }
    ]);
    const [activePart, setActivePart] = useState(1);

    const addQuestion = (partIndex) => {
        const newParts = [...parts];
        newParts[partIndex].questions.push({
            id: Date.now(),
            text: '',
            optionA: '', optionB: '', optionC: '', optionD: '',
            correct: 'A'
        });
        setParts(newParts);
    };

    const updateQuestion = (partIndex, qIndex, field, value) => {
        const newParts = [...parts];
        newParts[partIndex].questions[qIndex][field] = value;
        setParts(newParts);
    };

    const removeQuestion = (partIndex, qIndex) => {
        const newParts = [...parts];
        newParts[partIndex].questions.splice(qIndex, 1);
        setParts(newParts);
    };

    const handleSave = async () => {
        if (!examMeta.title.trim()) {
            alert("Please enter an exam title!");
            return;
        }

        // Validate at least one question exists
        const totalQuestions = parts.reduce((sum, p) => sum + p.questions.length, 0);
        if (totalQuestions === 0) {
            alert("Please add at least one question!");
            return;
        }

        // Convert to Exam Schema format
        const examData = {
            title: examMeta.title,
            duration: examMeta.duration,
            parts: parts.map(part => ({
                part_number: part.id,
                questions: part.questions.map((q, idx) => ({
                    question_number: idx + 1,
                    text: q.text || '',
                    options: [q.optionA || '', q.optionB || '', q.optionC || '', q.optionD || ''],
                    correct_answer: q.correct,
                    explanation: q.explanation || '',
                    image: null,
                    audio: null
                }))
            })).filter(p => p.questions.length > 0) // Only include parts with questions
        };

        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            if (!token) {
                alert("Please login first!");
                return;
            }

            const res = await fetch('http://localhost:5000/api/exams/manual', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(examData)
            });

            const data = await res.json();

            if (data.success) {
                alert(`Exam created successfully! ID: ${data.examId}`);
                // Reset form
                setExamMeta({ title: '', duration: 120 });
                setParts([
                    { id: 1, name: 'Part 1', questions: [] },
                    { id: 2, name: 'Part 2', questions: [] },
                    { id: 3, name: 'Part 3', questions: [] },
                    { id: 4, name: 'Part 4', questions: [] },
                    { id: 5, name: 'Part 5', questions: [] },
                    { id: 6, name: 'Part 6', questions: [] },
                    { id: 7, name: 'Part 7', questions: [] }
                ]);
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (err) {
            console.error(err);
            alert("Network error. Please try again.");
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 justify-between items-end">
                <div className="w-full md:w-1/2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">Exam Title</label>
                    <input
                        type="text"
                        value={examMeta.title}
                        onChange={e => setExamMeta({ ...examMeta, title: e.target.value })}
                        placeholder="e.g. TOEIC Practice Test 5"
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700 flex items-center gap-2"
                >
                    <Save size={18} /> Save Exam
                </button>
            </div>

            <div className="flex h-[800px]">
                {/* Sidebar Parts */}
                <div className="w-64 bg-gray-50 border-r border-gray-200 overflow-y-auto">
                    <div className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Sections</div>
                    {parts.map((p, idx) => (
                        <button
                            key={p.id}
                            onClick={() => setActivePart(p.id)}
                            className={`w-full text-left px-4 py-3 border-l-4 transition-all ${activePart === p.id
                                ? 'bg-white border-blue-600 text-blue-700 font-bold shadow-sm'
                                : 'border-transparent text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {p.name} <span className="text-xs font-normal text-gray-400 ml-1">({p.questions.length})</span>
                        </button>
                    ))}
                </div>

                {/* Editor Area */}
                <div className="flex-1 overflow-y-auto p-8 bg-white">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-800">Editing {parts[activePart - 1].name}</h2>
                        <button
                            onClick={() => addQuestion(activePart - 1)}
                            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-100 flex items-center gap-2"
                        >
                            <Plus size={16} /> Add Question
                        </button>
                    </div>

                    <div className="space-y-6">
                        {parts[activePart - 1].questions.length === 0 && (
                            <div className="text-center py-20 text-gray-400 border-2 border-dashed rounded-xl">
                                No questions yet. Click "Add Question" to start.
                            </div>
                        )}

                        {parts[activePart - 1].questions.map((q, qIdx) => (
                            <div key={q.id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-gray-50/50">
                                <div className="flex justify-between mb-4">
                                    <span className="font-bold text-gray-500">#{qIdx + 1}</span>
                                    <button onClick={() => removeQuestion(activePart - 1, qIdx)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="md:col-span-2">
                                        <input
                                            type="text"
                                            placeholder="Question Text..."
                                            value={q.text}
                                            onChange={(e) => updateQuestion(activePart - 1, qIdx, 'text', e.target.value)}
                                            className="w-full p-2 border rounded focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Option A"
                                        value={q.optionA || ''}
                                        onChange={(e) => updateQuestion(activePart - 1, qIdx, 'optionA', e.target.value)}
                                        className="w-full p-2 border rounded text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Option B"
                                        value={q.optionB || ''}
                                        onChange={(e) => updateQuestion(activePart - 1, qIdx, 'optionB', e.target.value)}
                                        className="w-full p-2 border rounded text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Option C"
                                        value={q.optionC || ''}
                                        onChange={(e) => updateQuestion(activePart - 1, qIdx, 'optionC', e.target.value)}
                                        className="w-full p-2 border rounded text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Option D"
                                        value={q.optionD || ''}
                                        onChange={(e) => updateQuestion(activePart - 1, qIdx, 'optionD', e.target.value)}
                                        className="w-full p-2 border rounded text-sm"
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm font-bold text-gray-700">Correct Answer:</label>
                                        <select
                                            value={q.correct}
                                            onChange={(e) => updateQuestion(activePart - 1, qIdx, 'correct', e.target.value)}
                                            className="p-1 border rounded"
                                        >
                                            <option value="A">A</option>
                                            <option value="B">B</option>
                                            <option value="C">C</option>
                                            <option value="D">D</option>
                                        </select>
                                    </div>
                                    <div className="flex gap-2 text-gray-400">
                                        <button title="Upload Image" className="hover:text-blue-600"><ImageIcon size={18} /></button>
                                        <button title="Upload Audio" className="hover:text-purple-600"><Music size={18} /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
