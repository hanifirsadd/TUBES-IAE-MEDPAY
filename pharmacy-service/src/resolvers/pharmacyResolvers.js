const Medicine = require('../models/Medicine');

const resolvers = {
  Query: {
    // Medicine Queries
    getMedicine: async (_, { id }) => {
      try {
        const medicine = await Medicine.findById(id);
        if (!medicine) {
          throw new Error(`Medicine not found with ID: ${id}`);
        }
        return medicine;
      } catch (error) {
        throw new Error(`Error fetching medicine: ${error.message}`);
      }
    },

    getMedicines: async () => {
      try {
        const medicines = await Medicine.find({ isActive: true }).sort({ name: 1 });
        return medicines;
      } catch (error) {
        throw new Error(`Error fetching medicines: ${error.message}`);
      }
    },

    getMedicinesByCategory: async (_, { category }) => {
      try {
        const medicines = await Medicine.find({ 
          category, 
          isActive: true 
        }).sort({ name: 1 });
        return medicines;
      } catch (error) {
        throw new Error(`Error fetching medicines: ${error.message}`);
      }
    },

    searchMedicines: async (_, { query }) => {
      try {
        const medicines = await Medicine.find({
          $and: [
            { isActive: true },
            {
              $or: [
                { name: { $regex: query, $options: 'i' } },
                { genericName: { $regex: query, $options: 'i' } }
              ]
            }
          ]
        }).sort({ name: 1 });
        return medicines;
      } catch (error) {
        throw new Error(`Error searching medicines: ${error.message}`);
      }
    },

    getLowStockMedicines: async (_, { threshold }) => {
      try {
        const medicines = await Medicine.find({
          stock: { $lte: threshold },
          isActive: true
        }).sort({ stock: 1 });
        return medicines;
      } catch (error) {
        throw new Error(`Error fetching low stock medicines: ${error.message}`);
      }
    }
  },

  Mutation: {
    // Medicine Mutations
    addMedicine: async (_, { input }) => {
      try {
        const medicine = new Medicine(input);
        await medicine.save();
        return medicine;
      } catch (error) {
        throw new Error(`Error adding medicine: ${error.message}`);
      }
    },

    updateMedicine: async (_, { id, input }) => {
      try {
        const medicine = await Medicine.findByIdAndUpdate(
          id,
          { ...input, updatedAt: Date.now() },
          { new: true, runValidators: true }
        );

        if (!medicine) {
          throw new Error(`Medicine not found with ID: ${id}`);
        }

        return medicine;
      } catch (error) {
        throw new Error(`Error updating medicine: ${error.message}`);
      }
    },

    updateMedicineStock: async (_, { id, quantity }) => {
      try {
        const medicine = await Medicine.findById(id);
        if (!medicine) {
          throw new Error(`Medicine not found with ID: ${id}`);
        }

        medicine.stock += quantity;
        if (medicine.stock < 0) {
          throw new Error('Insufficient stock');
        }

        await medicine.save();
        return medicine;
      } catch (error) {
        throw new Error(`Error updating stock: ${error.message}`);
      }
    },

    deleteMedicine: async (_, { id }) => {
      try {
        const medicine = await Medicine.findByIdAndUpdate(
          id,
          { isActive: false },
          { new: true }
        );

        if (!medicine) {
          throw new Error(`Medicine not found with ID: ${id}`);
        }

        return true;
      } catch (error) {
        throw new Error(`Error deleting medicine: ${error.message}`);
      }
    }
  }
};

module.exports = resolvers;
