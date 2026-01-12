const typeDefs = `
  type BillItem {
    description: String!
    cost: Float!
    quantity: Int!
  }

  type Bill {
    id: ID!
    visitId: ID!
    patientId: ID!
    items: [BillItem!]!
    totalCost: Float!
    paymentStatus: String!
    paymentDate: String
    createdAt: String!
    updatedAt: String!
  }

  input BillItemInput {
    description: String!
    cost: Float!
    quantity: Int
  }

  input CreateBillInput {
    visitId: ID!
    patientId: ID!
    items: [BillItemInput!]!
  }

  input UpdateBillInput {
    items: [BillItemInput!]
    paymentStatus: String
  }

  type PaymentStatus {
    status: String!
    message: String
    totalUnpaid: Float
  }

  type Query {
    # Query utama untuk integrasi dengan HIS
    getBillByVisit(visitId: ID!): Bill
    
    # Query untuk validasi pembayaran dari HIS
    checkPayment(nim: String!): PaymentStatus!
    
    # Query tambahan
    getBill(id: ID!): Bill
    getBillsByPatient(patientId: ID!): [Bill!]!
    getAllBills: [Bill!]!
    getBillsByStatus(paymentStatus: String!): [Bill!]!
  }

  type Mutation {
    createBill(input: CreateBillInput!): Bill!
    updateBill(id: ID!, input: UpdateBillInput!): Bill!
    updatePaymentStatus(id: ID!, paymentStatus: String!): Bill!
    deleteBill(id: ID!): Boolean!
  }
`;

module.exports = typeDefs;
