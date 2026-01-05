const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// Create sample directory structure
const sampleDir = path.join(__dirname, 'sample_exam_media');

// Create directories
const dirs = [
    sampleDir,
    path.join(sampleDir, 'part1'),
    path.join(sampleDir, 'part3'),
    path.join(sampleDir, 'part7')
];

dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Create placeholder files (text files as placeholders)
const files = {
    'listening_full.mp3': 'This is a placeholder for the 45-minute listening audio file.\nIn production, this would be an actual MP3 file.',
    'part1/q1.jpg': 'Placeholder image for Part 1 Question 1',
    'part1/q2.jpg': 'Placeholder image for Part 1 Question 2',
    'part3/conv1.mp3': 'Placeholder audio for Part 3 Conversation 1',
    'part7/passage1a.jpg': 'Placeholder image for Part 7 Passage 1A (Email)',
    'part7/passage1b.jpg': 'Placeholder image for Part 7 Passage 1B (Reply)'
};

Object.entries(files).forEach(([filename, content]) => {
    const filepath = path.join(sampleDir, filename);
    fs.writeFileSync(filepath, content);
    console.log(`✅ Created: ${filename}`);
});

// Create ZIP file
const output = fs.createWriteStream(path.join(__dirname, 'sample_exam_media.zip'));
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
    console.log('\n🎉 ZIP file created successfully!');
    console.log(`📦 Size: ${archive.pointer()} bytes`);
    console.log(`📁 Location: ${path.join(__dirname, 'sample_exam_media.zip')}`);
    console.log('\n📋 Next steps:');
    console.log('1. Login as admin (admin@example.com / admin)');
    console.log('2. Go to /admin/import');
    console.log('3. Upload TOEIC_Import_Template.xlsx + sample_exam_media.zip');
    console.log('4. Click "Upload & Process"');

    // Cleanup sample directory
    fs.rmSync(sampleDir, { recursive: true, force: true });
    console.log('\n🧹 Cleaned up temporary files');
});

archive.on('error', (err) => {
    throw err;
});

archive.pipe(output);
archive.directory(sampleDir, false);
archive.finalize();

console.log('📦 Creating sample ZIP file...\n');
