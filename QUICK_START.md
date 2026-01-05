# 🚀 QUICK START GUIDE - IMPORT YOUR FIRST EXAM

## ✅ Prerequisites
- ✅ Server running (`node server.js`)
- ✅ Frontend running (`npm run dev` in frontend folder)
- ✅ Admin account (admin@example.com / admin)

## 📦 Files Ready
1. **Excel Template**: `TOEIC_Import_Template.xlsx`
2. **Sample Media**: `sample_exam_media.zip`

## 🎯 STEP-BY-STEP IMPORT

### Step 1: Login as Admin
1. Go to `http://localhost:3000/login`
2. Email: `admin@example.com`
3. Password: `admin`
4. Click "Sign In"

### Step 2: Navigate to Import Page
1. Click "Admin" in navbar (or go to `/admin/dashboard`)
2. Click "Create New Exam" button
3. Or directly go to `/admin/import`

### Step 3: Upload Files
1. Select **"Smart Bulk Import"** tab
2. **Drag & Drop** or click to upload:
   - Excel: `TOEIC_Import_Template.xlsx`
   - ZIP: `sample_exam_media.zip`
3. Wait for analysis (should show ~15 valid rows)
4. Click **"Upload & Process"**

### Step 4: Monitor Progress
Watch the console for:
```
📁 Files received
📊 Parsed X rows from Excel
📦 ZIP extracted
🔗 Grouped into X item groups
✅ Uploaded: listening_full.mp3
✅ Uploaded: part1/q1.jpg
...
🎉 Exam created successfully
```

### Step 5: Verify Import
1. Check response for `examId`
2. Go to `/exams` as regular user
3. Should see the imported exam
4. Click "Start Test" to preview

## 📊 What's in the Sample?

The template includes:
- **Part 1**: 2 questions (with images)
- **Part 2**: 1 question (3 options)
- **Part 3**: 1 conversation (3 questions, 1 audio)
- **Part 5**: 1 grammar question
- **Part 6**: 1 passage (4 questions)
- **Part 7**: 1 double passage (5 questions, 2 images)

**Total**: ~15 questions (sample only)

## 🐛 Troubleshooting

### Issue: "Both Excel and Zip files are required"
- Make sure both files are selected
- Check file extensions (.xlsx and .zip)

### Issue: "Unauthorized"
- Make sure you're logged in as admin
- Check localStorage has valid token

### Issue: "File not found in ZIP"
- The sample uses placeholder files
- For real exams, ensure filenames match exactly

### Issue: Upload stuck
- Check browser console for errors
- Check server terminal for logs
- Verify Cloudinary credentials in `.env`

## 🎓 Creating Your Own Exam

### 1. Prepare Excel File
Use `TOEIC_Import_Template.xlsx` as reference:
- Fill in all required columns
- Use unique GroupIDs (e.g., G_001, G_002)
- Match ResourceFile names with ZIP contents

### 2. Prepare Media Files
Create ZIP with structure:
```
your_exam.zip
├── listening_full.mp3 (45-min audio for Part 1-4)
├── part1/
│   ├── q1.jpg
│   └── q2.jpg
├── part3/
│   └── conversation1.mp3
└── part7/
    ├── email.jpg
    └── reply.jpg
```

### 3. Upload
Follow steps above with your files

## 📝 Excel Column Reference

| Column | Required | Example | Notes |
|--------|----------|---------|-------|
| Part | Yes | 1-7 | Part number |
| GroupID | Yes | G_101 | Unique per group |
| QuestionNumber | Yes | 1-200 | Sequential |
| QuestionText | No | "What is...?" | Empty for Part 1,2 |
| OptionA-D | Yes | "Answer A" | Part 2 only A-C |
| CorrectAnswer | Yes | A | A/B/C/D |
| Explanation | No | "Because..." | Optional |
| ResourceType | No | audio/image/text | For media |
| ResourceFile | No | part1/q1.jpg | Filename in ZIP |
| PassageText | No | "Dear..." | For Part 6,7 text |

## 🎉 Success Indicators

After successful import, you should see:
```json
{
  "success": true,
  "message": "Exam imported successfully",
  "examId": "...",
  "stats": {
    "totalParts": 7,
    "totalGroups": 15,
    "totalQuestions": 15
  }
}
```

## 🔄 Next Steps

1. **Publish the exam**:
   ```bash
   node publishExams.js
   ```

2. **View as user**:
   - Logout from admin
   - Login as regular user
   - Go to `/exams`
   - Click "Start Test"

3. **Create more exams**:
   - Duplicate the template
   - Add your questions
   - Upload new ZIP with media

## 📚 Documentation

- **Import Strategy**: `docs/IMPORT_STRATEGY.md`
- **Schema Details**: `docs/SCHEMA_V2_SUMMARY.md`
- **Migration Notes**: `docs/MIGRATION_COMPLETE.md`

---

**Need help?** Check the console logs for detailed error messages!
