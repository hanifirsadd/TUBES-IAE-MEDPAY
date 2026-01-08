const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  cost: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    default: 1
  }
});

const billSchema = new mongoose.Schema({
  visitId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  patientId: {
    type: String,
    required: true,
    index: true
  },
  items: [billItemSchema],
  totalCost: {
    type: Number,
    required: true,
    default: 0
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'CANCELLED'],
    default: 'PENDING'
  },
  paymentDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate total cost before saving
billSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    this.totalCost = this.items.reduce((total, item) => {
      return total + (item.cost * item.quantity);
    }, 0);
  }
  next();
});

const Bill = mongoose.model('Bill', billSchema);

module.exports = Bill;
