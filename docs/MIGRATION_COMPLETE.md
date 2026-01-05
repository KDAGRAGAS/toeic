# ✅ MIGRATION COMPLETE - NEW EXAM SCHEMA

## 🎯 CHANGES MADE

### Files Replaced:
- ✅ `models/Exam.js` - New schema with Item Groups (old → Exam.old.js)
- ✅ `controllers/examController.js` - New import logic (old → examController.old.js)
- ✅ `routes/examRoutes.js` - Updated routes

### Files Deleted:
- ❌ `routes/examRoutesV2.js` - Merged into main routes
- ❌ V2 references removed from server.js

### Files Updated:
- ✅ `server.js` - Removed V2 routes
- ✅ `SmartImportWizard.js` - Uses `/import` endpoint

## 📊 NEW SCHEMA STRUCTURE

```javascript
Exam {
  title: String,
  duration: Number,
  parts: [
    {
      part_number: 1-7,
      title: "Part X",
      global_audio: "url", // For Part 1-4 (45-min file)
      groups: [
        {
          group_id: "G_101",
          resources: [
            { type: "audio/image/text", url: "...", content: "..." }
          ],
          questions: [
            { question_number, text, options, correct_answer, explanation }
          ]
        }
      ]
    }
  ]
}
```

## 🚀 API ENDPOINTS

### Import:
- `POST /api/exams/import` - Upload Excel + ZIP (Admin only)

### Get Exams:
- `GET /api/exams` - List all published exams
- `GET /api/exams/:id` - Get single exam

### Manual Creation:
- `POST /api/exams/manual` - Create exam manually (Admin only)

## 📝 EXCEL FORMAT

Required columns:
- Part, GroupID, QuestionNumber
- QuestionText, OptionA, OptionB, OptionC, OptionD
- CorrectAnswer, Explanation
- ResourceType, ResourceFile, PassageText

## 📦 ZIP STRUCTURE

```
exam_media.zip
├── listening_full.mp3 (45-min audio for Part 1-4)
├── part1/q1.jpg
├── part3/conv1.mp3
└── part7/passage1a.jpg
```

## ⚙️ TESTING

1. **Use template**: `TOEIC_Import_Template.xlsx`
2. **Create ZIP** with media files
3. **Login as admin** → `/admin/import`
4. **Upload** Excel + ZIP
5. **Verify** in database

## 🔄 MIGRATION NOTES

### Old Data:
- Old schema backed up as `Exam.old.js`
- Old controller backed up as `examController.old.js`
- Can be migrated later if needed

### Breaking Changes:
- Submit exam endpoint temporarily disabled
- Need to update frontend exam session to use new structure
- Need to update result viewing logic

## 📋 NEXT STEPS

1. ✅ Test import with template
2. ⏳ Update exam session page for new structure
3. ⏳ Implement submit exam for new schema
4. ⏳ Update result viewing
5. ⏳ Migrate old exams (if any)

## 🎓 KEY IMPROVEMENTS

✅ **Item Group Architecture** - Matches TOEIC structure
✅ **Global Listening Audio** - No need to split 45-min file
✅ **Flexible Resources** - Supports double/triple passages
✅ **Better Organization** - Cleaner data model
✅ **Easier Import** - GroupID-based mapping
