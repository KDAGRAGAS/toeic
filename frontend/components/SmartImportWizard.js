'use client';

import React, { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, FileArchive, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SmartImportWizard() {
    const [step, setStep] = useState(1);
    const [excelFile, setExcelFile] = useState(null);
    const [zipFile, setZipFile] = useState(null);

    // Analysis State
    const [analysis, setAnalysis] = useState(null); // { totalRows, partsFound, errors: [] }
    const [isUploading, setIsUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);

    // -- STEP 1: EXCEL HANDLER --
    const handleExcelDrop = useCallback((e) => {
        e.preventDefault();
        const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];

        if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
            setExcelFile(file);
            analyzeExcel(file);
        } else {
            alert("Please upload a valid Excel file (.xlsx)");
        }
    }, []);

    const analyzeExcel = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const json = XLSX.utils.sheet_to_json(sheet);

            // Perform Health Check
            const errors = [];
            const parts = new Set();
            let validRows = 0;

            json.forEach((row, idx) => {
                const rowNum = idx + 2; // Header is 1
                if (row.Part) parts.add(row.Part);

                // Critical Checks
                if (!row.QuestionNumber) errors.push(`Row ${rowNum}: Missing QuestionNumber`);
                if (!row.CorrectAnswer && row.Part) errors.push(`Row ${rowNum}: Missing CorrectAnswer`);
                if (row.Part && ![1, 2, 3, 4, 5, 6, 7].includes(parseInt(row.Part))) errors.push(`Row ${rowNum}: Invalid Part ${row.Part}`);

                if (row.Part && row.QuestionNumber) validRows++;
            });

            setAnalysis({
                totalRows: json.length,
                validRows,
                partsFound: Array.from(parts).sort(),
                errors: errors.slice(0, 10) // Show top 10
            });
        };
        reader.readAsArrayBuffer(file);
    };

    // -- STEP 2: ZIP HANDLER --
    const handleZipDrop = useCallback((e) => {
        e.preventDefault();
        const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
        if (file && file.name.endsWith('.zip')) {
            setZipFile(file);
        } else {
            alert('Please upload a .zip file');
        }
    }, []);

    // -- STEP 3: SUBMIT --
    const handleSubmit = async () => {
        if (!excelFile || !zipFile) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('excel', excelFile);
        formData.append('zip', zipFile);
        formData.append('title', excelFile.name.replace('.xlsx', ''));

        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}')?.token;

            const res = await fetch('http://localhost:5000/api/exams/import', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            const data = await res.json();
            setUploadResult(data);
        } catch (err) {
            console.error(err);
            setUploadResult({ success: false, message: 'Network Error' });
        } finally {
            setIsUploading(false);
        }
    };

    // -- RENDER HELPERS --
    const StepCard = ({ number, title, active, children }) => (
        <div className={`border rounded-xl p-6 transition-all ${active ? 'bg-white border-blue-500 shadow-lg ring-1 ring-blue-100' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
            <div className="flex items-center gap-3 mb-4">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${active ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                    {number}
                </span>
                <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
            </div>
            {children}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8 font-sans">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-gray-900">Smart Exam Import</h1>
                <p className="text-gray-500 mt-2">Bulk upload questions from Excel with automatic media mapping</p>
            </div>

            {/* STEP 1: EXCEL */}
            <StepCard number="1" title="Upload Question Data (Excel)" active={step >= 1}>
                {!analysis ? (
                    <div
                        onDrop={handleExcelDrop}
                        onDragOver={e => e.preventDefault()}
                        className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:bg-blue-50 transition cursor-pointer"
                    >
                        <FileSpreadsheet className="mx-auto h-12 w-12 text-green-600 mb-3" />
                        <p className="text-gray-600">Drag & Drop your <strong>.xlsx</strong> file here</p>
                        <input type="file" onChange={handleExcelDrop} className="hidden" id="excel-upload" accept=".xlsx" />
                        <label htmlFor="excel-upload" className="mt-4 inline-block text-blue-600 hover:underline cursor-pointer">or browse file</label>
                    </div>
                ) : (
                    <div className="bg-green-50 rounded-lg p-5 border border-green-200">
                        <div className="flex items-start justify-between">
                            <div>
                                <h4 className="font-bold text-green-800 flex items-center gap-2">
                                    <CheckCircle size={18} /> Analysis Complete
                                </h4>
                                <p className="text-sm text-green-700 mt-1">Found {analysis.validRows} valid questions across Parts: {analysis.partsFound.join(', ')}</p>
                            </div>
                            <button onClick={() => { setAnalysis(null); setExcelFile(null); }} className="text-xs text-red-500 hover:underline">Remove</button>
                        </div>

                        {analysis.errors.length > 0 && (
                            <div className="mt-4 bg-white p-3 rounded border border-red-100">
                                <h5 className="text-xs font-bold text-red-600 flex items-center gap-1 mb-2">
                                    <AlertTriangle size={12} /> {analysis.errors.length} Issues Found (First 10)
                                </h5>
                                <ul className="text-xs text-red-500 space-y-1">
                                    {analysis.errors.map((e, i) => <li key={i}>{e}</li>)}
                                </ul>
                            </div>
                        )}

                        {analysis.errors.length === 0 && (
                            <button
                                onClick={() => setStep(2)}
                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                            >
                                Continue to Media
                            </button>
                        )}
                    </div>
                )}
            </StepCard>

            {/* STEP 2: ZIP */}
            {step >= 2 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <StepCard number="2" title="Upload Media Assets (Zip)" active={step >= 2}>
                        {!zipFile ? (
                            <div
                                onDrop={handleZipDrop}
                                onDragOver={e => e.preventDefault()}
                                className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:bg-purple-50 transition cursor-pointer"
                            >
                                <FileArchive className="mx-auto h-12 w-12 text-purple-600 mb-3" />
                                <p className="text-gray-600">Drag & Drop your <strong>.zip</strong> file containing images/audio</p>
                                <input type="file" onChange={handleZipDrop} className="hidden" id="zip-upload" accept=".zip" />
                            </div>
                        ) : (
                            <div className="bg-purple-50 rounded-lg p-5 border border-purple-200 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <FileArchive className="text-purple-600" />
                                    <div>
                                        <p className="font-bold text-gray-800">{zipFile.name}</p>
                                        <p className="text-xs text-gray-500">Ready to upload</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleSubmit}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 shadow-lg transition flex items-center gap-2"
                                >
                                    Start Import
                                </button>
                            </div>
                        )}
                    </StepCard>
                </motion.div>
            )}

            {/* STEP 3: RESULT OVERLAY */}
            <AnimatePresence>
                {(isUploading || uploadResult) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
                    >
                        <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
                            {isUploading ? (
                                <div className="py-8">
                                    <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-6" />
                                    <h3 className="text-xl font-bold text-gray-800">Importing Exam...</h3>
                                    <p className="text-gray-500 mt-2">Uploading assets and processing valid questions.</p>
                                    <p className="text-xs text-gray-400 mt-4">This usually takes 1-2 minutes.</p>
                                </div>
                            ) : (
                                <div className="py-4">
                                    {uploadResult.success ? (
                                        <>
                                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <CheckCircle size={32} />
                                            </div>
                                            <h3 className="text-2xl font-bold text-green-700">Success!</h3>
                                            <p className="text-gray-600 mt-2">{uploadResult.message}</p>
                                            <div className="mt-6 bg-gray-50 p-4 rounded text-left text-sm">
                                                <p><strong>Exam ID:</strong> {uploadResult.examId}</p>
                                            </div>
                                            <button
                                                onClick={() => window.location.reload()}
                                                className="mt-6 w-full py-3 bg-gray-900 text-white rounded-lg font-medium"
                                            >
                                                Import Another
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <AlertTriangle size={32} />
                                            </div>
                                            <h3 className="text-xl font-bold text-red-700">Import Failed</h3>
                                            <p className="text-red-600 mt-2">{uploadResult.message}</p>
                                            <button
                                                onClick={() => { setUploadResult(null); setIsUploading(false); }}
                                                className="mt-6 w-full py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                                            >
                                                Try Again
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
