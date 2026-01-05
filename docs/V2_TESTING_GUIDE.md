# V2 IMPORT SYSTEM - TESTING GUIDE

## ✅ WHAT'S BEEN IMPLEMENTED

### Backend:
1. **`models/ExamV2.js`** - New schema with Item Groups
2. **`controllers/examControllerV2.js`** - Import logic with:
   - Excel parsing and grouping
   - ZIP extraction
   - Cloudinary upload
   - Global audio support
3. **`routes/examRoutesV2.js`** - New endpoints:
   - `POST /api/exams/import-v2` (Admin only)
   - `GET /api/exams/v2` (Get all V2 exams)
   - `GET /api/exams/v2/:id` (Get single V2 exam)
4. **Server updated** to register V2 routes

### Frontend:
1. **`SmartImportWizard.js`** updated to use `/import-v2` endpoint

### Templates:
1. **`TOEIC_Import_Template.xlsx`** - Ready-to-use Excel template
2. **`docs/IMPORT_STRATEGY.md`** - Complete documentation
3. **`docs/SCHEMA_V2_SUMMARY.md`** - Schema overview

## 🧪 TESTING STEPS

### Step 1: Prepare Test Data

1. **Use the generated template:**
   ```
   TOEIC_Import_Template.xlsx
   ```

2. **Create a test ZIP file** with structure:
   ```
   test_exam.zip
   ├── listening_full.mp3 (45-min audio for Part 1-4)
   ├── part1/
   │   ├── q1.jpg
   │   └── q2.jpg
   ├── part3/
   │   └── conv1.mp3
   └── part7/
       ├── passage1a.jpg
       └── passage1b.jpg
   ```

### Step 2: Test Import via UI

1. Login as **admin** (`admin@example.com` / `admin`)
2. Go to `/admin/import`
3. Click "Smart Bulk Import" tab
4. Upload Excel + ZIP
5. Check console for logs
6. Should see success message with exam ID

### Step 3: Verify in Database

Run this script to check:
```bash
node -e "
const mongoose = require('mongoose');
const ExamV2 = require('./models/ExamV2');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const exams = await ExamV2.find();
  console.log('V2 Exams:', exams.length);
  exams.forEach(e => console.log('-', e.title, '|', e.parts.length, 'parts'));
  process.exit(0);
});
"
```

### Step 4: Test API Endpoints

**Get all V2 exams:**
```bash
curl http://localhost:5000/api/exams/v2
```

**Get specific exam:**
```bash
curl http://localhost:5000/api/exams/v2/{EXAM_ID}
```

### Step 5: Publish and View

1. Run publish script:
   ```bash
   node publishExams.js
   ```

2. Go to `/exams` as regular user
3. Should see the imported exam

## 🐛 TROUBLESHOOTING

### Issue: "Both Excel and Zip files are required"
- Check file upload fields are named 'excel' and 'zip'
- Verify multer is configured correctly

### Issue: "File not found in ZIP"
- Check ResourceFile column matches actual filenames
- Verify ZIP structure (no extra nested folders)

### Issue: "Upload failed"
- Check Cloudinary credentials in `.env`:
  ```
  CLOUDINARY_CLOUD_NAME=your_cloud_name
  CLOUDINARY_API_KEY=your_api_key
  CLOUDINARY_API_SECRET=your_api_secret
  ```

### Issue: "Unauthorized"
- Make sure you're logged in as admin
- Check localStorage has valid token

## 📊 EXPECTED RESULTS

After successful import, you should see:
```json
{
  "success": true,
  "message": "Exam imported successfully",
  "examId": "...",
  "stats": {
    "totalParts": 7,
    "totalGroups": 50,
    "totalQuestions": 200
  }
}
```

## 🔄 MIGRATION FROM V1

To migrate existing exams:
1. Export V1 exam data
2. Convert to new Excel format
3. Re-import using V2 system
4. Update frontend to use V2 endpoints

## 📝 NEXT STEPS

1. ✅ Test import with sample data
2. ⏳ Update frontend exam session to render V2 structure
3. ⏳ Add submit exam logic for V2
4. ⏳ Create migration script for existing exams
