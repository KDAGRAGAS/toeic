# TOEIC DATABASE SCHEMA V2 - SUMMARY

## 🎯 KEY IMPROVEMENTS

### 1. **Item Group Architecture**
Thay vì lưu questions riêng lẻ, chúng ta lưu theo **Item Groups** - đơn vị logic của TOEIC:
- **Part 1, 2, 5**: 1 Group = 1 Question + 1 Resource
- **Part 3, 4**: 1 Group = 1 Audio + 3 Questions
- **Part 6**: 1 Group = 1 Passage + 4 Questions
- **Part 7**: 1 Group = 1-3 Passages + 2-5 Questions

### 2. **Global Listening Audio**
- File audio 45 phút cho Part 1-4 được lưu ở `part.global_audio`
- Không cần chia nhỏ thành từng câu hỏi
- Frontend sẽ play audio này cho toàn bộ phần Listening

### 3. **Flexible Resources**
- Mỗi group có thể có **nhiều resources** (array)
- Hỗ trợ Part 7 Double/Triple Passages
- Resource types: `audio`, `image`, `text`

## 📊 SCHEMA STRUCTURE

```javascript
Exam {
  title: String,
  duration: Number,
  parts: [
    {
      part_number: 1-7,
      title: "Part X: ...",
      global_audio: "cloudinary_url", // For Part 1-4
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

## 📝 EXCEL IMPORT FORMAT

### Required Columns:
- `Part`: 1-7
- `GroupID`: Unique identifier (e.g., G_101)
- `QuestionNumber`: 1-200
- `QuestionText`: Question text
- `OptionA`, `OptionB`, `OptionC`, `OptionD`: Answer choices
- `CorrectAnswer`: A/B/C/D
- `Explanation`: Optional
- `ResourceType`: audio/image/text
- `ResourceFile`: Filename in ZIP
- `PassageText`: For Part 6,7 text passages

### Example:
```
Part | GroupID | QuestionNumber | QuestionText | ... | ResourceType | ResourceFile
3    | G_032   | 32             | Where...?    | ... | audio        | p3_conv1.mp3
3    | G_032   | 33             | What...?     | ... |              |
3    | G_032   | 34             | When...?     | ... |              |
```

## 📦 ZIP FILE STRUCTURE

```
exam_media.zip
├── listening_full.mp3          # 45-min audio for Part 1-4
├── part1/
│   ├── q1.jpg
│   └── q2.jpg
├── part3/
│   └── conv1.mp3 (optional)
├── part7/
│   ├── passage1a.jpg
│   └── passage1b.jpg
```

## 🔧 MIGRATION PLAN

### Option 1: Keep Both Schemas
- `Exam.js` (old) - For existing data
- `ExamV2.js` (new) - For new imports
- Gradually migrate old exams

### Option 2: Full Migration
1. Export existing exams to Excel
2. Re-import using new format
3. Replace `Exam.js` with `ExamV2.js`

## 🚀 NEXT STEPS

1. **Update Import Controller** to use new schema
2. **Update Frontend** to render groups instead of flat questions
3. **Create Migration Script** for existing data
4. **Test with Sample Data**

## 📄 FILES CREATED

- `models/ExamV2.js` - New schema definition
- `docs/IMPORT_STRATEGY.md` - Detailed import guide
- `generateTemplate.js` - Excel template generator
- `TOEIC_Import_Template.xlsx` - Ready-to-use template

## 💡 BENEFITS

✅ **Cleaner Data Structure** - Matches TOEIC format exactly
✅ **Easier Import** - GroupID makes mapping simple
✅ **Flexible Resources** - Supports all Part 7 variations
✅ **Global Audio** - No need to split 45-min file
✅ **Better Performance** - Fewer database queries
✅ **Easier Maintenance** - Logical grouping
