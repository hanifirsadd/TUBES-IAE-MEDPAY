const typeDefs = `
  type Medicine {
    id: ID!
    name: String!
    genericName: String
    category: String!
    price: Float!
    stock: Int!
    unit: String!
    description: String
    manufacturer: String
    expiryDate: String
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  input MedicineInput {
    name: String!
    genericName: String
    category: String
    price: Float!
    stock: Int!
    unit: String!
    description: String
    manufacturer: String
    expiryDate: String
  }

  input UpdateMedicineInput {
    name: String
    genericName: String
    category: String
    price: Float
    stock: Int
    unit: String
    description: String
    manufacturer: String
    expiryDate: String
    isActive: Boolean
  }

  type Query {
    # Medicine Queries
    getMedicine(id: ID!): Medicine
    getMedicines: [Medicine!]!
    getMedicinesByCategory(category: String!): [Medicine!]!
    searchMedicines(query: String!): [Medicine!]!
    getLowStockMedicines(threshold: Int!): [Medicine!]!
  }

  type Mutation {
    # Medicine Mutations
    addMedicine(input: MedicineInput!): Medicine!
    updateMedicine(id: ID!, input: UpdateMedicineInput!): Medicine!
    updateMedicineStock(id: ID!, quantity: Int!): Medicine!
    deleteMedicine(id: ID!): Boolean!
  }
`;

module.exports = typeDefs;

