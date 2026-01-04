'use client';

import React, { useState } from 'react';
import SmartImportWizard from '../../../components/SmartImportWizard';
import ManualExamBuilder from '../../../components/ManualExamBuilder';
import TemplateDownloader from '../../../components/TemplateDownloader';
import { Upload, PenTool } from 'lucide-react';

export default function ImportPage() {
    const [mode, setMode] = useState('bulk'); // 'bulk' or 'manual'

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 md:px-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <header className="mb-8 text-center">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Exam Management Center</h1>
                    <p className="text-gray-500 mt-2">Create new exams via bulk import or manual entry</p>
                </header>

                {/* TAB SWITCHER */}
                <div className="flex justify-center gap-4 mb-8">
                    <button
                        onClick={() => setMode('bulk')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${mode === 'bulk'
                                ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-300 ring-offset-2'
                                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        <Upload size={18} /> Smart Bulk Import
                    </button>
                    <button
                        onClick={() => setMode('manual')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${mode === 'manual'
                                ? 'bg-green-600 text-white shadow-lg ring-2 ring-green-300 ring-offset-2'
                                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        <PenTool size={18} /> Manual Creator
                    </button>
                </div>

                {/* CONTENT AREA */}
                <div className="transition-all duration-300">
                    {mode === 'bulk' ? (
                        <div className="space-y-8">
                            {/* New Feature: Template Downloader */}
                            <TemplateDownloader />
                            <SmartImportWizard />
                        </div>
                    ) : (
                        <ManualExamBuilder />
                    )}
                </div>
            </div>
        </div>
    );
}
