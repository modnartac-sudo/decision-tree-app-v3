const mongoose = require('mongoose');

const NodeSchema = new mongoose.Schema({
  ranking: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  type: {
    type: String,
    enum: ['PAGE', 'BUTTON'],
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  htmlCode: {
    type: String,
    default: ''
  },
  files: [{
    name: String,
    githubUrl: String,
    type: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  buttons: [{
    label: String,
    description: String,
    targetRanking: String
  }],
  outcomes: [{
    label: String,
    description: String,
    targetRanking: String
  }],
  parentRanking: {
    type: String,
    default: null
  },
  position: {
    x: Number,
    y: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
NodeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to determine if ranking represents a PAGE or BUTTON
NodeSchema.statics.getRankingType = function(ranking) {
  // Remove parentheses and split by - and --
  const clean = ranking.replace(/[()]/g, '');
  const parts = clean.split(/--?/);
  
  // Odd number of parts = PAGE, Even = BUTTON
  return parts.length % 2 === 1 ? 'PAGE' : 'BUTTON';
};

// Method to get parent ranking
NodeSchema.statics.getParentRanking = function(ranking) {
  const clean = ranking.replace(/[()]/g, '');
  const parts = clean.split(/(-{1,2})/);
  
  if (parts.length <= 1) return null;
  
  // Remove last number and separator
  parts.pop(); // Remove last number
  parts.pop(); // Remove last separator
  
  return parts.length > 0 ? `(${parts.join('')})` : null;
};

module.exports = mongoose.model('Node', NodeSchema);
