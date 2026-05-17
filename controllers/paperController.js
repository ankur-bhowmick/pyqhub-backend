const Paper = require('../models/Paper');
const fs = require('fs');
const path = require('path');

// Get papers by university (with optional year filter)
exports.getPapersByUniversity = async (req, res) => {
    try {
        const filter = { universityId: req.params.universityId };
        if (req.query.year) filter.year = parseInt(req.query.year);
        if (req.query.semester) filter.semester = req.query.semester;

        const papers = await Paper.find(filter)
            .populate('universityId', 'name')
            .sort({ year: -1, subject: 1 });

        // Get unique years and semesters for filter dropdowns
        const allPapers = await Paper.find({ universityId: req.params.universityId });
        const years = [...new Set(allPapers.map(p => p.year))].sort((a, b) => b - a);
        const semesters = [...new Set(allPapers.map(p => p.semester).filter(s => s && s.trim()))].sort();

        res.json({ papers, years, semesters });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch papers' });
    }
};

// Get all papers (admin)
exports.getAllPapers = async (req, res) => {
    try {
        const papers = await Paper.find()
            .populate('universityId', 'name')
            .sort({ createdAt: -1 });
        res.json({ papers });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch papers' });
    }
};

// Create paper with file upload (admin)
exports.createPaper = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'PDF file is required' });
        }
        const { universityId, subject, year, semester, examType, syllabusType, paperType, paperCategory } = req.body;
        const paper = await Paper.create({
            universityId,
            subject,
            year: parseInt(year),
            semester,
            examType,
            syllabusType,
            paperType,
            paperCategory,
            paperFile: req.file.filename,
            originalName: req.file.originalname
        });
        res.status(201).json({ message: 'Paper added successfully', paper });
    } catch (error) {
        // Clean up uploaded file if DB save fails
        if (req.file) {
            const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        res.status(500).json({ message: error.message || 'Failed to add paper' });
    }
};

// Update paper (admin) - optionally replace file
exports.updatePaper = async (req, res) => {
    try {
        const existingPaper = await Paper.findById(req.params.id);
        if (!existingPaper) {
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            }
            return res.status(404).json({ message: 'Paper not found' });
        }

        // Explicitly pick only safe fields (don't spread raw FormData body)
        const updateData = {};
        if (req.body.universityId) updateData.universityId = req.body.universityId;
        if (req.body.subject) updateData.subject = req.body.subject;
        if (req.body.year) updateData.year = parseInt(req.body.year);
        if (req.body.semester !== undefined) updateData.semester = req.body.semester;
        if (req.body.examType) updateData.examType = req.body.examType;
        if (req.body.syllabusType !== undefined) updateData.syllabusType = req.body.syllabusType;
        if (req.body.paperType) updateData.paperType = req.body.paperType;
        if (req.body.paperCategory !== undefined) updateData.paperCategory = req.body.paperCategory;

        if (req.file) {
            // Safely delete old file
            if (existingPaper.paperFile) {
                const oldFilePath = path.join(__dirname, '..', 'uploads', existingPaper.paperFile);
                try {
                    if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
                } catch (fileErr) {
                    console.error('Could not delete old file:', fileErr.message);
                }
            }

            updateData.paperFile = req.file.filename;
            updateData.originalName = req.file.originalname;
        }

        const paper = await Paper.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
        res.json({ message: 'Paper updated successfully', paper });
    } catch (error) {
        console.error('Update paper error:', error);
        // Clean up newly uploaded file if DB update fails
        if (req.file) {
            const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
            try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
        }
        res.status(500).json({ message: error.message || 'Failed to update paper' });
    }
};

// Delete paper (admin) - also delete file
exports.deletePaper = async (req, res) => {
    try {
        const paper = await Paper.findByIdAndDelete(req.params.id);
        if (!paper) {
            return res.status(404).json({ message: 'Paper not found' });
        }
        // Delete file from disk
        const filePath = path.join(__dirname, '..', 'uploads', paper.paperFile);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        res.json({ message: 'Paper deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete paper' });
    }
};

// Get stats (admin)
exports.getStats = async (req, res) => {
    try {
        const totalPapers = await Paper.countDocuments();
        res.json({ stats: { totalPapers } });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch stats' });
    }
};
