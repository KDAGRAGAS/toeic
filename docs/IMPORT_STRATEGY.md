# TOEIC EXAM IMPORT STRATEGY

## 1. EXCEL FORMAT SPECIFICATION

### Sheet Structure
The Excel file should have the following columns:

| Column | Description | Example |
|--------|-------------|---------|
| `Part` | Part number (1-7) | 1 |
| `GroupID` | Unique group identifier | G_101 |
| `QuestionNumber` | Question number (1-200) | 1 |
| `QuestionText` | Question text (optional for Part 1,2) | "What is the man doing?" |
| `OptionA` | Option A text | "Reading a book" |
| `OptionB` | Option B text | "Writing a letter" |
| `OptionC` | Option C text | "Making a call" |
| `OptionD` | Option D text (empty for Part 2) | "Drinking coffee" |
| `CorrectAnswer` | Correct option (A/B/C/D) | A |
| `Explanation` | Explanation text | "The man is clearly..." |
| `ResourceType` | Type: audio/image/text | image |
| `ResourceFile` | Filename in ZIP | part1_q1.jpg |
| `PassageText` | Text content for Part 6,7 | "Dear Sir/Madam..." |

### Example Rows

#### Part 1 (Single Question with Image)
```
Part | GroupID | QuestionNumber | QuestionText | OptionA | OptionB | OptionC | OptionD | CorrectAnswer | ResourceType | ResourceFile
1    | G_001   | 1              |              | Reading | Writing | Calling | Drinking | A            | image        | p1_q1.jpg
```

#### Part 3 (Conversation - 3 Questions, 1 Audio)
```
Part | GroupID | QuestionNumber | QuestionText           | OptionA | OptionB | OptionC | OptionD | CorrectAnswer | ResourceType | ResourceFile
3    | G_032   | 32             | Where are the speakers? | Office  | Store   | Bank    | Hotel   | A            | audio        | p3_conv1.mp3
3    | G_032   | 33             | What does the man want? | Coffee  | Water   | Tea     | Juice   | B            |              |
3    | G_032   | 34             | When will they meet?    | 2 PM    | 3 PM    | 4 PM    | 5 PM    | C            |              |
```

#### Part 7 (Double Passage - 5 Questions, 2 Images)
```
Part | GroupID | QuestionNumber | QuestionText              | ... | ResourceType | ResourceFile
7    | G_175   | 175            | What is the main purpose? | ... | image        | p7_passage1a.jpg
7    | G_175   | 176            | Who is the sender?        | ... | image        | p7_passage1b.jpg
7    | G_175   | 177            | When is the deadline?     | ... |              |
7    | G_175   | 178            | What is suggested?        | ... |              |
7    | G_175   | 179            | What can be inferred?     | ... |              |
```

## 2. ZIP FILE STRUCTURE

```
exam_media.zip
├── listening_full.mp3          # 45-minute audio for Part 1-4
├── part1/
│   ├── p1_q1.jpg
│   ├── p1_q2.jpg
│   └── ...
├── part3/
│   ├── p3_conv1.mp3 (optional individual clips)
│   └── ...
├── part7/
│   ├── p7_passage1a.jpg
│   ├── p7_passage1b.jpg
│   └── ...
```

## 3. IMPORT ALGORITHM

### Step 1: Parse Excel
```javascript
const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

// Group by Part and GroupID
const groupedData = {};
rows.forEach(row => {
  const key = `${row.Part}_${row.GroupID}`;
  if (!groupedData[key]) {
    groupedData[key] = {
      part: row.Part,
      groupId: row.GroupID,
      resources: [],
      questions: []
    };
  }
  
  // Add resource if specified
  if (row.ResourceFile) {
    groupedData[key].resources.push({
      type: row.ResourceType,
      filename: row.ResourceFile,
      content: row.PassageText || null
    });
  }
  
  // Add question
  groupedData[key].questions.push({
    question_number: row.QuestionNumber,
    text: row.QuestionText || '',
    options: [row.OptionA, row.OptionB, row.OptionC, row.OptionD].filter(Boolean),
    correct_answer: row.CorrectAnswer,
    explanation: row.Explanation || ''
  });
});
```

### Step 2: Upload Media to Cloudinary
```javascript
const uploadedResources = {};

for (const group of Object.values(groupedData)) {
  for (const resource of group.resources) {
    if (resource.filename && !uploadedResources[resource.filename]) {
      const filePath = path.join(unzipPath, resource.filename);
      const result = await cloudinary.uploader.upload(filePath, {
        resource_type: 'auto',
        folder: 'toeic-exams'
      });
      uploadedResources[resource.filename] = result.secure_url;
    }
  }
}
```

### Step 3: Build Exam Object
```javascript
const examData = {
  title: req.body.title || 'Imported Exam',
  duration: 120,
  parts: []
};

// Group by part number
const partGroups = {};
Object.values(groupedData).forEach(group => {
  if (!partGroups[group.part]) {
    partGroups[group.part] = {
      part_number: group.part,
      title: `Part ${group.part}`,
      groups: []
    };
  }
  
  partGroups[group.part].groups.push({
    group_id: group.groupId,
    resources: group.resources.map(r => ({
      type: r.type,
      url: uploadedResources[r.filename] || null,
      content: r.content,
      filename: r.filename
    })),
    questions: group.questions
  });
});

examData.parts = Object.values(partGroups);
```

### Step 4: Handle Global Listening Audio
```javascript
// Check if listening_full.mp3 exists
const globalAudioPath = path.join(unzipPath, 'listening_full.mp3');
if (fs.existsSync(globalAudioPath)) {
  const result = await cloudinary.uploader.upload(globalAudioPath, {
    resource_type: 'video', // mp3 is treated as video
    folder: 'toeic-exams'
  });
  
  // Assign to all listening parts (1-4)
  examData.parts.forEach(part => {
    if (part.part_number <= 4) {
      part.global_audio = result.secure_url;
    }
  });
}
```

## 4. VALIDATION RULES

1. **GroupID must be unique** within the same part
2. **Question numbers must be sequential** (1-200)
3. **Part 2 must have 3 options** (A, B, C)
4. **Other parts must have 4 options** (A, B, C, D)
5. **ResourceFile must exist in ZIP** if specified
6. **Part 3,4 groups must have exactly 3 questions**
7. **Part 6 groups must have 4 questions**
8. **Part 7 groups must have 2-5 questions**

## 5. ERROR HANDLING

- Missing files → Skip and log warning
- Invalid GroupID → Reject import
- Duplicate question numbers → Reject import
- Invalid correct_answer → Reject import
