const Prescription = require('../models/Prescription');
const axios = require('axios');

const PHARMACY_SERVICE_URL = process.env.PHARMACY_SERVICE_URL || 'http://pharmacy-service:4002/graphql';

const resolvers = {
  Query: {
    getPrescription: async (_, { id }) => {
      try {
        const prescription = await Prescription.findById(id);
        if (!prescription) {
          throw new Error(`Prescription not found with ID: ${id}`);
        }
        return prescription;
      } catch (error) {
        throw new Error(`Error fetching prescription: ${error.message}`);
      }
    },

    getPrescriptionsByVisit: async (_, { visitId }) => {
      try {
        const prescriptions = await Prescription.find({ visitId }).sort({ createdAt: -1 });
        return prescriptions;
      } catch (error) {
        throw new Error(`Error fetching prescriptions: ${error.message}`);
      }
    },

    getPrescriptionsByPatient: async (_, { patientId }) => {
      try {
        const prescriptions = await Prescription.find({ patientId }).sort({ createdAt: -1 });
        return prescriptions;
      } catch (error) {
        throw new Error(`Error fetching prescriptions: ${error.message}`);
      }
    },

    getPrescriptionsByStatus: async (_, { status }) => {
      try {
        const prescriptions = await Prescription.find({ status }).sort({ createdAt: -1 });
        return prescriptions;
      } catch (error) {
        throw new Error(`Error fetching prescriptions: ${error.message}`);
      }
    },

    getAllPrescriptions: async () => {
      try {
        const prescriptions = await Prescription.find().sort({ createdAt: -1 });
        return prescriptions;
      } catch (error) {
        throw new Error(`Error fetching prescriptions: ${error.message}`);
      }
    }
  },

  Mutation: {
    createPrescription: async (_, { input }) => {
      try {
        // Validate medicine stock via Pharmacy Service
        const prescriptionItems = [];
        
        for (const item of input.medicines) {
          try {
            const response = await axios.post(PHARMACY_SERVICE_URL, {
              query: `
                query {
                  getMedicine(id: "${item.medicineId}") {
                    id
                    name
                    price
                    stock
                    isActive
                  }
                }
              `
            });

            if (response.data.errors) {
              throw new Error(`Medicine not found with ID: ${item.medicineId}`);
            }

            const medicine = response.data.data.getMedicine;

            if (!medicine.isActive) {
              throw new Error(`Medicine ${medicine.name} is not active`);
            }

            if (medicine.stock < item.quantity) {
              throw new Error(`Insufficient stock for ${medicine.name}`);
            }

            prescriptionItems.push({
              medicineId: item.medicineId,
              medicineName: medicine.name,
              quantity: item.quantity,
              dosage: item.dosage,
              price: medicine.price
            });
          } catch (error) {
            throw new Error(`Error validating medicine: ${error.message}`);
          }
        }

        const prescription = new Prescription({
          ...input,
          medicines: prescriptionItems
        });

        await prescription.save();
        return prescription;
      } catch (error) {
        throw new Error(`Error creating prescription: ${error.message}`);
      }
    },

    updatePrescriptionStatus: async (_, { id, status }) => {
      try {
        const prescription = await Prescription.findByIdAndUpdate(
          id,
          { status, updatedAt: Date.now() },
          { new: true, runValidators: true }
        );

        if (!prescription) {
          throw new Error(`Prescription not found with ID: ${id}`);
        }

        return prescription;
      } catch (error) {
        throw new Error(`Error updating prescription status: ${error.message}`);
      }
    },

    dispensePrescription: async (_, { id }) => {
      try {
        const prescription = await Prescription.findById(id);
        
        if (!prescription) {
          throw new Error(`Prescription not found with ID: ${id}`);
        }

        if (prescription.status === 'DISERAHKAN') {
          throw new Error('Prescription already dispensed');
        }

        if (prescription.status === 'CANCELLED') {
          throw new Error('Cannot dispense cancelled prescription');
        }

        // Update medicine stock via Pharmacy Service
        for (const item of prescription.medicines) {
          try {
            const response = await axios.post(PHARMACY_SERVICE_URL, {
              query: `
                mutation {
                  updateMedicineStock(id: "${item.medicineId}", quantity: ${-item.quantity}) {
                    id
                    name
                    stock
                  }
                }
              `
            });

            if (response.data.errors) {
              throw new Error(`Error updating stock for ${item.medicineName}`);
            }
          } catch (error) {
            throw new Error(`Error updating medicine stock: ${error.message}`);
          }
        }

        prescription.status = 'DISERAHKAN';
        prescription.dispensedAt = Date.now();
        await prescription.save();

        return prescription;
      } catch (error) {
        throw new Error(`Error dispensing prescription: ${error.message}`);
      }
    },

    cancelPrescription: async (_, { id }) => {
      try {
        const prescription = await Prescription.findById(id);
        
        if (!prescription) {
          throw new Error(`Prescription not found with ID: ${id}`);
        }

        if (prescription.status === 'DISERAHKAN') {
          throw new Error('Cannot cancel dispensed prescription');
        }

        prescription.status = 'CANCELLED';
        await prescription.save();

        return prescription;
      } catch (error) {
        throw new Error(`Error cancelling prescription: ${error.message}`);
      }
    }
  }
};

module.exports = resolvers;
