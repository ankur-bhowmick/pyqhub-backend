const express = require('express');
const router = express.Router();
const { getPapersByUniversity, getAllPapers, createPaper, updatePaper, deletePaper, getStats } = require('../controllers/paperController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../config/upload');

router.get('/university/:universityId', getPapersByUniversity);
router.get('/all', auth, roleCheck('admin'), getAllPapers);
router.get('/stats', auth, roleCheck('admin'), getStats);
router.post('/', auth, roleCheck('admin'), upload.single('paperFile'), createPaper);
router.put('/:id', auth, roleCheck('admin'), upload.single('paperFile'), updatePaper);
router.delete('/:id', auth, roleCheck('admin'), deletePaper);

module.exports = router;
