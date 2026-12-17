
const mongoose = require('mongoose');
const CallSheet = require('../models/CallSheet');
const crypto = require('crypto');

const getAllSheets = async (req, res) => {
  try {
    const sheets = await CallSheet.find()
      .sort({ shootDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sheets.length,
      data: sheets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// CREATE a call sheet

const createSheet = async (req, res) => {
  try {
    const {
      shootDate,
      location,
      generalCallTime,
      scenes,
      cast
    } = req.body;

    // Generate a secure random edit token
    const editToken = crypto.randomBytes(32).toString('hex');

    // Hash the token before storing it
    const editTokenHash = crypto
      .createHash('sha256')
      .update(editToken)
      .digest('hex');

    const sheet = await CallSheet.create({
      shootDate,
      location,
      generalCallTime,
      scenes,
      cast,
      editTokenHash
    });

    const safeSheet = sheet.toObject();
delete safeSheet.editTokenHash;

res.status(201).json({
  success: true,
  message: 'Call sheet created successfully',
  data: safeSheet,
  editToken
});

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// READ one call sheet
const getSheet = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid call sheet ID'
      });
    }

    const sheet = await CallSheet.findById(req.params.id);

    if (!sheet) {
      return res.status(404).json({
        success: false,
        message: 'Call sheet not found'
      });
    }

    // Sort scenes and cast by time
    const result = sheet.toObject();

    result.scenes.sort((a, b) => a.time.localeCompare(b.time));
    result.cast.sort((a, b) => a.callTime.localeCompare(b.callTime));

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE a call sheet
const updateSheet = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid call sheet ID'
      });
    }

    const allowedFields = [
      'shootDate',
      'location',
      'generalCallTime',
      'scenes',
      'cast'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const sheet = await CallSheet.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!sheet) {
      return res.status(404).json({
        success: false,
        message: 'Call sheet not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Call sheet updated successfully',
      data: sheet
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE a call sheet
const deleteSheet = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid call sheet ID'
      });
    }

    const sheet = await CallSheet.findByIdAndDelete(req.params.id);

    if (!sheet) {
      return res.status(404).json({
        success: false,
        message: 'Call sheet not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Call sheet deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllSheets,
  createSheet,
  getSheet,
  updateSheet,
  deleteSheet
};