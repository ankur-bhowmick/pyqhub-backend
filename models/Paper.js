const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
    universityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'University',
        required: [true, 'University is required']
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true
    },
    year: {
        type: Number,
        required: [true, 'Year is required']
    },
    semester: {
        type: String,
        trim: true,
        default: ''
    },
    examType: {
        type: String,
        enum: ['Mid-Term', 'End-Term', 'Supplementary', 'Other'],
        default: 'End-Term'
    },
    syllabusType: {
        type: String,
        trim: true,
        default: ''
    },
    paperType: {
        type: String,
        enum: ['Theory', 'Practical'],
        default: 'Theory'
    },
    paperCategory: {
        type: String,
        enum: ['Major', 'Minor', 'SEC', 'MDC', 'VAC', 'Language Paper', 'Other', ''],
        default: ''
    },
    paperFile: {
        type: String,
        required: [true, 'Paper file is required']
    },
    originalName: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('Paper', paperSchema);
