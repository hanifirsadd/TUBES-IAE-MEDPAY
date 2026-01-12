const Bill = require('../models/Bill');
const axios = require('axios');

const resolvers = {
  Query: {
    // Query utama untuk integrasi dengan HIS
    getBillByVisit: async (_, { visitId }) => {
      try {
        const bill = await Bill.findOne({ visitId });
        if (!bill) {
          throw new Error(`Bill not found for visit ID: ${visitId}`);
        }
        return bill;
      } catch (error) {
        throw new Error(`Error fetching bill: ${error.message}`);
      }
    },

    // Query untuk validasi pembayaran dari HIS
    checkPayment: async (_, { nim }) => {
      try {
        // nim adalah patientId dari HIS
        const bills = await Bill.find({ patientId: nim });
        
        if (!bills || bills.length === 0) {
          return {
            status: 'PAID',
            message: 'No bills found for this patient',
            totalUnpaid: 0
          };
        }

        // Cek apakah ada tagihan yang belum dibayar
        const unpaidBills = bills.filter(bill => 
          bill.paymentStatus === 'PENDING' || bill.paymentStatus === 'UNPAID'
        );

        if (unpaidBills.length > 0) {
          const totalUnpaid = unpaidBills.reduce((sum, bill) => sum + bill.totalCost, 0);
          return {
            status: 'UNPAID',
            message: `Patient has ${unpaidBills.length} unpaid bill(s)`,
            totalUnpaid
          };
        }

        return {
          status: 'PAID',
          message: 'All bills are paid',
          totalUnpaid: 0
        };
      } catch (error) {
        console.error('Error checking payment status:', error);
        // Fail open - return PAID jika ada error agar tidak memblokir visit
        return {
          status: 'PAID',
          message: 'Payment check unavailable',
          totalUnpaid: 0
        };
      }
    },

    getBill: async (_, { id }) => {
      try {
        const bill = await Bill.findById(id);
        if (!bill) {
          throw new Error(`Bill not found with ID: ${id}`);
        }
        return bill;
      } catch (error) {
        throw new Error(`Error fetching bill: ${error.message}`);
      }
    },

    getBillsByPatient: async (_, { patientId }) => {
      try {
        const bills = await Bill.find({ patientId }).sort({ createdAt: -1 });
        return bills;
      } catch (error) {
        throw new Error(`Error fetching bills: ${error.message}`);
      }
    },

    getAllBills: async () => {
      try {
        const bills = await Bill.find().sort({ createdAt: -1 });
        return bills;
      } catch (error) {
        throw new Error(`Error fetching bills: ${error.message}`);
      }
    },

    getBillsByStatus: async (_, { paymentStatus }) => {
      try {
        const bills = await Bill.find({ paymentStatus }).sort({ createdAt: -1 });
        return bills;
      } catch (error) {
        throw new Error(`Error fetching bills: ${error.message}`);
      }
    }
  },

  Mutation: {
    createBill: async (_, { input }) => {
      try {
        // Verify visit exists in HIS (optional integration)
        if (process.env.HIS_GRAPHQL_URL) {
          try {
            const response = await axios.post(process.env.HIS_GRAPHQL_URL, {
              query: `
                query {
                  getVisit(id: "${input.visitId}") {
                    id
                    patientId
                  }
                }
              `
            });

            if (response.data.errors) {
              console.warn('Warning: Could not verify visit in HIS');
            }
          } catch (error) {
            console.warn('Warning: HIS integration not available');
          }
        }

        // Check if bill already exists for this visit
        const existingBill = await Bill.findOne({ visitId: input.visitId });
        if (existingBill) {
          throw new Error(`Bill already exists for visit ID: ${input.visitId}`);
        }

        const bill = new Bill(input);
        await bill.save();
        return bill;
      } catch (error) {
        throw new Error(`Error creating bill: ${error.message}`);
      }
    },

    updateBill: async (_, { id, input }) => {
      try {
        const bill = await Bill.findByIdAndUpdate(
          id,
          { ...input, updatedAt: Date.now() },
          { new: true, runValidators: true }
        );

        if (!bill) {
          throw new Error(`Bill not found with ID: ${id}`);
        }

        return bill;
      } catch (error) {
        throw new Error(`Error updating bill: ${error.message}`);
      }
    },

    updatePaymentStatus: async (_, { id, paymentStatus }) => {
      try {
        const updateData = {
          paymentStatus,
          updatedAt: Date.now()
        };

        if (paymentStatus === 'PAID') {
          updateData.paymentDate = Date.now();
        }

        const bill = await Bill.findByIdAndUpdate(
          id,
          updateData,
          { new: true, runValidators: true }
        );

        if (!bill) {
          throw new Error(`Bill not found with ID: ${id}`);
        }

        return bill;
      } catch (error) {
        throw new Error(`Error updating payment status: ${error.message}`);
      }
    },

    deleteBill: async (_, { id }) => {
      try {
        const bill = await Bill.findByIdAndDelete(id);
        if (!bill) {
          throw new Error(`Bill not found with ID: ${id}`);
        }
        return true;
      } catch (error) {
        throw new Error(`Error deleting bill: ${error.message}`);
      }
    }
  }
};

module.exports = resolvers;
