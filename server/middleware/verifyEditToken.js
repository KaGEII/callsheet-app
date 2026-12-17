
const crypto = require('crypto');
const mongoose = require('mongoose');
const CallSheet = require('../models/CallSheet');

const verifyEditToken = async (req, res, next) => {
  try {
    const { id } = req.params;
    const token = req.get('x-edit-token');

    // Validate MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid call sheet ID'
      });
    }

    // Check whether token was provided
    if (!token || typeof token !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Edit token required'
      });
    }

    // Retrieve the sheet and explicitly include its token hash
    const sheet = await CallSheet.findById(id).select('+editTokenHash');

    if (!sheet) {
      return res.status(404).json({
        success: false,
        message: 'Call sheet not found'
      });
    }

    if (!sheet.editTokenHash) {
      return res.status(403).json({
        success: false,
        message: 'This sheet does not have an edit key. Create a new sheet.'
      });
    }

    // Hash the submitted token
    const submittedHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Compare hashes safely
    const storedHash = Buffer.from(sheet.editTokenHash, 'hex');
    const receivedHash = Buffer.from(submittedHash, 'hex');

    if (
      storedHash.length !== receivedHash.length ||
      !crypto.timingSafeEqual(storedHash, receivedHash)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Invalid edit token'
      });
    }

    // Token verified
    req.callSheet = sheet;

    next();

  } catch (error) {
    console.error('Edit token verification error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify edit token'
    });
  }
};

module.exports = verifyEditToken;
