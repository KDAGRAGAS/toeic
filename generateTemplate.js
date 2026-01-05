const XLSX = require('xlsx');

// Create sample data for Excel template with CORRECT column names
const sampleData = [
    // Part 1 - Photographs (6 questions)
    { Part: 1, GroupID: 'G_001', QuestionNumber: 1, QuestionText: '', OptionA: 'A man is reading', OptionB: 'A man is writing', OptionC: 'A man is walking', OptionD: 'A man is sitting', CorrectAnswer: 'D', Explanation: 'The man is sitting at a desk', ResourceType: 'image', ResourceFile: 'part1/q1.jpg', PassageText: '' },
    { Part: 1, GroupID: 'G_002', QuestionNumber: 2, QuestionText: '', OptionA: 'People are shopping', OptionB: 'People are eating', OptionC: 'People are working', OptionD: 'People are sleeping', CorrectAnswer: 'A', Explanation: '', ResourceType: 'image', ResourceFile: 'part1/q2.jpg', PassageText: '' },

    // Part 2 - Question-Response (3 options only - NO OptionD)
    { Part: 2, GroupID: 'G_007', QuestionNumber: 7, QuestionText: '', OptionA: 'Yes, I do', OptionB: 'No, thank you', OptionC: 'At 3 PM', OptionD: '', CorrectAnswer: 'A', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 2, GroupID: 'G_008', QuestionNumber: 8, QuestionText: '', OptionA: 'In the office', OptionB: 'Tomorrow morning', OptionC: 'By email', OptionD: '', CorrectAnswer: 'B', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },

    // Part 3 - Conversations (3 questions per group, shared audio)
    { Part: 3, GroupID: 'G_032', QuestionNumber: 32, QuestionText: 'Where are the speakers?', OptionA: 'In an office', OptionB: 'In a store', OptionC: 'In a bank', OptionD: 'In a hotel', CorrectAnswer: 'A', Explanation: '', ResourceType: 'audio', ResourceFile: 'part3/conv1.mp3', PassageText: '' },
    { Part: 3, GroupID: 'G_032', QuestionNumber: 33, QuestionText: 'What does the man want?', OptionA: 'Coffee', OptionB: 'Water', OptionC: 'Tea', OptionD: 'Juice', CorrectAnswer: 'B', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 3, GroupID: 'G_032', QuestionNumber: 34, QuestionText: 'When will they meet?', OptionA: '2 PM', OptionB: '3 PM', OptionC: '4 PM', OptionD: '5 PM', CorrectAnswer: 'C', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },

    // Part 5 - Incomplete Sentences
    { Part: 5, GroupID: 'G_101', QuestionNumber: 101, QuestionText: 'The meeting _____ at 9 AM tomorrow.', OptionA: 'start', OptionB: 'starts', OptionC: 'started', OptionD: 'starting', CorrectAnswer: 'B', Explanation: 'Simple present for scheduled events', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 5, GroupID: 'G_102', QuestionNumber: 102, QuestionText: 'Please _____ the report by Friday.', OptionA: 'submit', OptionB: 'submits', OptionC: 'submitted', OptionD: 'submitting', CorrectAnswer: 'A', Explanation: 'Imperative form', ResourceType: '', ResourceFile: '', PassageText: '' },

    // Part 6 - Text Completion (4 questions per passage)
    { Part: 6, GroupID: 'G_131', QuestionNumber: 131, QuestionText: 'Question about blank 1', OptionA: 'however', OptionB: 'therefore', OptionC: 'moreover', OptionD: 'although', CorrectAnswer: 'B', Explanation: '', ResourceType: 'text', ResourceFile: '', PassageText: 'Dear valued customer, We are pleased to announce our new service...' },
    { Part: 6, GroupID: 'G_131', QuestionNumber: 132, QuestionText: 'Question about blank 2', OptionA: 'will be', OptionB: 'has been', OptionC: 'is', OptionD: 'was', CorrectAnswer: 'A', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 6, GroupID: 'G_131', QuestionNumber: 133, QuestionText: 'Question about blank 3', OptionA: 'option1', OptionB: 'option2', OptionC: 'option3', OptionD: 'option4', CorrectAnswer: 'C', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 6, GroupID: 'G_131', QuestionNumber: 134, QuestionText: 'Question about blank 4', OptionA: 'option1', OptionB: 'option2', OptionC: 'option3', OptionD: 'option4', CorrectAnswer: 'D', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },

    // Part 7 - Reading Comprehension (Double Passage - 5 questions)
    { Part: 7, GroupID: 'G_175', QuestionNumber: 175, QuestionText: 'What is the main purpose of the email?', OptionA: 'To request information', OptionB: 'To make a complaint', OptionC: 'To place an order', OptionD: 'To confirm a meeting', CorrectAnswer: 'A', Explanation: '', ResourceType: 'image', ResourceFile: 'part7/passage1a.jpg', PassageText: '' },
    { Part: 7, GroupID: 'G_175', QuestionNumber: 176, QuestionText: 'Who is the sender?', OptionA: 'A customer', OptionB: 'A manager', OptionC: 'A supplier', OptionD: 'An employee', CorrectAnswer: 'B', Explanation: '', ResourceType: 'image', ResourceFile: 'part7/passage1b.jpg', PassageText: '' },
    { Part: 7, GroupID: 'G_175', QuestionNumber: 177, QuestionText: 'When is the deadline?', OptionA: 'Monday', OptionB: 'Tuesday', OptionC: 'Wednesday', OptionD: 'Thursday', CorrectAnswer: 'C', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
    { Part: 7, GroupID: 'G_175', QuestionNumber: 178, QuestionText: 'What is suggested?', OptionA: 'Call back', OptionB: 'Send email', OptionC: 'Visit office', OptionD: 'Wait for response', CorrectAnswer: 'D', Explanation: '', ResourceType: '', ResourceFile: '', PassageText: '' },
];

// Create workbook
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(sampleData);

// Set column widths
ws['!cols'] = [
    { wch: 6 },  // Part
    { wch: 10 }, // GroupID
    { wch: 15 }, // QuestionNumber
    { wch: 40 }, // QuestionText
    { wch: 20 }, // OptionA
    { wch: 20 }, // OptionB
    { wch: 20 }, // OptionC
    { wch: 20 }, // OptionD
    { wch: 15 }, // CorrectAnswer
    { wch: 30 }, // Explanation
    { wch: 12 }, // ResourceType
    { wch: 25 }, // ResourceFile
    { wch: 50 }, // PassageText
];

XLSX.utils.book_append_sheet(wb, ws, 'Exam Data');

// Write file
XLSX.writeFile(wb, 'TOEIC_Import_Template_NEW.xlsx');

console.log('✅ Template created: TOEIC_Import_Template_NEW.xlsx');
console.log('\n📋 Column Names:');
console.log('- Part, GroupID, QuestionNumber');
console.log('- QuestionText, OptionA, OptionB, OptionC, OptionD');
console.log('- CorrectAnswer, Explanation');
console.log('- ResourceType, ResourceFile, PassageText');
console.log('\n⚠️  IMPORTANT:');
console.log('- Part 2: Leave OptionD EMPTY (only 3 options)');
console.log('- Part 3,4,6,7: Use same GroupID for questions in same group');
console.log('- ResourceFile: Must match filenames in ZIP');
console.log('\n📦 Next: Create ZIP file with media');
console.log('   node createSampleZip.js');
