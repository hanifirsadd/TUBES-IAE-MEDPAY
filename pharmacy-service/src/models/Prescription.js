const mongoose = require('mongoose');

const prescriptionItemSchema = new mongoose.Schema({
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  medicineName: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  dosage: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  }
});

const prescriptionSchema = new mongoose.Schema({
  visitId: {
    type: String,
    required: true,
    index: true
  },
  patientId: {
    type: String,
    required: true,
    index: true
  },
  doctorId: {
    type: String,
    required: true
  },
  medicines: [prescriptionItemSchema],
  totalCost: {
    type: Number,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ['PENDING', 'DISERAHKAN', 'CANCELLED'],
    default: 'PENDING'
  },
  notes: {
    type: String
  },
  dispensedAt: {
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
prescriptionSchema.pre('save', function(next) {
  if (this.medicines && this.medicines.length > 0) {
    this.totalCost = this.medicines.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
  next();
});

const Prescription = mongoose.model('Prescription', prescriptionSchema);

module.exports = Prescription;
