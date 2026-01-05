# 🎓 TOEIC PLATFORM - COMPLETE SYSTEM

## 🚀 QUICK START

### 1. Start Backend
```bash
node server.js
```
Server runs on `http://localhost:5000`

### 2. Start Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000`

### 3. Login
- **Admin**: `admin@example.com` / `admin`
- **User**: Create account or use existing

### 4. Import First Exam
See **[QUICK_START.md](./QUICK_START.md)** for detailed guide

---

## 📁 PROJECT STRUCTURE

```
toeic/
├── models/
│   ├── Exam.js              # New schema with Item Groups
│   ├── ExamResult.js        # Exam submission results
│   └── User.js              # User accounts
├── controllers/
│   ├── examController.js    # Import, get exams
│   ├── authController.js    # Login, register
│   └── adminController.js   # Admin dashboard
├── routes/
│   ├── examRoutes.js        # Exam endpoints
│   ├── authRoutes.js        # Auth endpoints
│   └── adminRoutes.js       # Admin endpoints
├── frontend/
│   ├── app/
│   │   ├── dashboard/       # User dashboard
│   │   ├── exams/           # Exam listing & session
│   │   ├── admin/           # Admin pages
│   │   └── practice/        # Practice mode
│   └── components/
│       ├── Header.tsx       # Navigation
│       ├── SmartImportWizard.js  # Excel import UI
│       └── ManualExamBuilder.js  # Manual creator
├── docs/
│   ├── IMPORT_STRATEGY.md   # Import documentation
│   ├── SCHEMA_V2_SUMMARY.md # Schema overview
│   └── MIGRATION_COMPLETE.md # Migration notes
├── TOEIC_Import_Template.xlsx # Excel template
├── sample_exam_media.zip    # Sample media files
└── QUICK_START.md           # Getting started guide
```

---

## 🎯 FEATURES

### ✅ Implemented
- **User Authentication** (Login, Register, JWT)
- **Admin Dashboard** (Stats, User Management)
- **Exam Import** (Excel + ZIP bulk upload)
- **Manual Exam Creator** (UI-based creation)
- **Exam Listing** (Browse available exams)
- **Practice Mode** (Custom question sets)
- **User Dashboard** (Stats, Progress, Widgets)
- **Responsive UI** (Mobile-friendly)

### ⏳ In Progress
- **Exam Session** (Full test taking interface)
- **Submit & Scoring** (Auto-grading)
- **Result Review** (Detailed analytics)

### 📋 Planned
- **Audio Player** (For listening sections)
- **Time Attack Mode** (Timed challenges)
- **Vocabulary Builder** (Flashcards)
- **Leaderboard** (Rankings)

---

## 🗄️ DATABASE SCHEMA

### Exam Structure (New)
```javascript
{
  title: "ETS 2024 Test 1",
  duration: 120,
  parts: [
    {
      part_number: 1,
      title: "Part 1: Photographs",
      global_audio: "cloudinary_url", // 45-min file for Part 1-4
      groups: [
        {
          group_id: "G_001",
          resources: [
            { type: "image", url: "...", filename: "q1.jpg" }
          ],
          questions: [
            {
              question_number: 1,
              text: "",
              options: ["A", "B", "C", "D"],
              correct_answer: "A",
              explanation: "..."
            }
          ]
        }
      ]
    }
  ]
}
```

**Key Concepts:**
- **Item Groups**: Questions grouped by shared resources
- **Global Audio**: One 45-min file for all listening
- **Flexible Resources**: Array supports double/triple passages

---

## 🔌 API ENDPOINTS

### Authentication
```
POST /api/auth/register    - Create account
POST /api/auth/login       - Login
```

### Exams
```
GET  /api/exams            - List all published exams
GET  /api/exams/:id        - Get single exam
POST /api/exams/import     - Import Excel + ZIP (Admin)
POST /api/exams/manual     - Create manually (Admin)
```

### Admin
```
GET  /api/admin/dashboard  - Dashboard stats
GET  /api/admin/users      - User list
PUT  /api/admin/users/:id  - Update user (ban/unban)
```

### Practice
```
POST /api/practice/generate - Generate practice set
```

---

## 📊 IMPORT SYSTEM

### Excel Format
Required columns:
- `Part`, `GroupID`, `QuestionNumber`
- `QuestionText`, `OptionA-D`, `CorrectAnswer`
- `ResourceType`, `ResourceFile`, `PassageText`

### ZIP Structure
```
exam_media.zip
├── listening_full.mp3
├── part1/q1.jpg
├── part3/conv1.mp3
└── part7/passage1.jpg
```

### Process
1. Upload Excel + ZIP via `/admin/import`
2. System parses Excel and groups by GroupID
3. Extracts ZIP and uploads to Cloudinary
4. Creates Exam document in MongoDB
5. Returns exam ID and stats

**See [IMPORT_STRATEGY.md](./docs/IMPORT_STRATEGY.md) for details**

---

## 🛠️ UTILITIES

### Publish Exams
```bash
node publishExams.js
```
Sets `is_published: true` for all unpublished exams

### Create Sample ZIP
```bash
node createSampleZip.js
```
Generates `sample_exam_media.zip` for testing

### Generate Template
```bash
node generateTemplate.js
```
Creates `TOEIC_Import_Template.xlsx`

### Seed Admin
```bash
node seedAdmin.js
```
Creates default admin account

---

## 🔐 ENVIRONMENT VARIABLES

Create `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/toeic
JWT_SECRET=your_secret_key
PORT=5000

# Cloudinary (for media upload)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 📚 DOCUMENTATION

- **[QUICK_START.md](./QUICK_START.md)** - Getting started guide
- **[IMPORT_STRATEGY.md](./docs/IMPORT_STRATEGY.md)** - Import system details
- **[SCHEMA_V2_SUMMARY.md](./docs/SCHEMA_V2_SUMMARY.md)** - Database schema
- **[MIGRATION_COMPLETE.md](./docs/MIGRATION_COMPLETE.md)** - Migration notes

---

## 🎨 TECH STACK

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Cloudinary (Media storage)
- Multer (File upload)
- XLSX (Excel parsing)

### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Shadcn/UI Components
- Recharts (Data visualization)
- Zustand (State management)

---

## 🐛 TROUBLESHOOTING

### Server won't start
- Check MongoDB is running
- Verify `.env` file exists
- Check port 5000 is available

### Import fails
- Verify Cloudinary credentials
- Check Excel format matches template
- Ensure ZIP structure is correct
- Check console logs for details

### Frontend errors
- Run `npm install` in frontend folder
- Clear browser cache
- Check API URL (localhost:5000)

---

## 📞 SUPPORT

For issues or questions:
1. Check console logs (browser & server)
2. Review documentation in `docs/`
3. Verify environment variables
4. Check network tab in DevTools

---

**Built with ❤️ for TOEIC learners**
