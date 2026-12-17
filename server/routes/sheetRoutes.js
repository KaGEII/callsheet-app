
const express = require('express');
const router = express.Router();

const {
  getAllSheets,
  createSheet,
  getSheet,
  updateSheet,
  deleteSheet
} = require('../controllers/sheetController');

const verifyEditToken = require('../middleware/verifyEditToken');

// Public routes
router.post('/', createSheet);
router.get('/', getAllSheets);
router.get('/:id', getSheet);

// Protected routes
router.put('/:id', verifyEditToken, updateSheet);
router.delete('/:id', verifyEditToken, deleteSheet);

module.exports = router;
