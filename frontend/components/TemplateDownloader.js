'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, FileText, Info } from 'lucide-react';

export default function TemplateDownloader() {
    const handleDownload = () => {
        // 1. Define the Data Structure
        const guideData = [
            { Part: "GUIDE", Question_Text: "INSTRUCTIONS", Explanation: "Fill columns as follows:" },
            { Part: "1/2/5", Question_Text: "Single Questions", Explanation: "Leave Group_ID empty. Fill Q_Number, Text, Options, Answer." },
            { Part: "3/4/6/7", Question_Text: "Grouped Questions", Explanation: "Use SAME Group_ID for questions sharing audio/passage." },
            { Part: "Note", Question_Text: "Media Files", Explanation: "Filename in Media_File must match exactly the file in ZIP." }
        ];

        const sampleData = [
            {
                Part: 1, Group_ID: "", Q_Number: 1, Question_Text: "Look at the picture...",
                Option_A: "", Option_B: "", Option_C: "", Option_D: "",
                Correct_Answer: "A", Explanation: "Man is holding a bag", Media_File: "q1.jpg", Transcript_Passage: ""
            },
            {
                Part: 3, Group_ID: "G100", Q_Number: 32, Question_Text: "Where are they?",
                Option_A: "Office", Option_B: "Park", Option_C: "Home", Option_D: "Shop",
                Correct_Answer: "B", Explanation: "", Media_File: "conv_100.mp3", Transcript_Passage: ""
            },
            {
                Part: 3, Group_ID: "G100", Q_Number: 33, Question_Text: "What does the man want?",
                Option_A: "Coffee", Option_B: "Tea", Option_C: "Water", Option_D: "Milk",
                Correct_Answer: "A", Explanation: "", Media_File: "", Transcript_Passage: ""
            }
        ];

        // 2. Create Workbook
        const wb = XLSX.utils.book_new();

        // Sheet 1: Template
        const ws = XLSX.utils.json_to_sheet(sampleData);
        XLSX.utils.book_append_sheet(wb, ws, "Template");

        // Sheet 2: Guide
        const wsGuide = XLSX.utils.json_to_sheet(guideData);
        XLSX.utils.book_append_sheet(wb, wsGuide, "Guide");

        // 3. Download
        XLSX.writeFile(wb, "TOEIC_Import_Template.xlsx");
    };

    return (
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
                <Info className="text-indigo-600 mt-1 flex-shrink-0" />
                <div>
                    <h3 className="font-bold text-indigo-900">Need the Excel Template?</h3>
                    <p className="text-sm text-indigo-700">Download the standard format including a user guide and sample rows.</p>
                </div>
            </div>
            <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md shadow-sm transition whitespace-nowrap"
            >
                <Download size={18} />
                Download Excel Template
            </button>
        </div>
    );
}
