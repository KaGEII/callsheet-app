
const mongoose = require('mongoose');

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const sceneSchema = new mongoose.Schema({
  sceneNumber: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  time: {
    type: String,
    required: true,
    match: timeRegex
  }
});

const castSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  character: {
    type: String,
    required: true,
    trim: true
  },
  callTime: {
    type: String,
    required: true,
    match: timeRegex
  }
});

const callSheetSchema = new mongoose.Schema({
  shootDate: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  generalCallTime: {
    type: String,
    required: true,
    match: timeRegex
  },
  editTokenHash: {
  type: String,
  select: false
  },
  scenes: {
    type: [sceneSchema],
    default: []
  },
  cast: {
    type: [castSchema],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CallSheet', callSheetSchema);
