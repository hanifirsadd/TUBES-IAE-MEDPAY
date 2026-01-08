const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type PrescriptionItem {
    medicineId: ID!
    medicineName: String!
    quantity: Int!
    dosage: String!
    price: Float!
  }

  type Prescription {
    id: ID!
    visitId: String!
    patientId: String!
    doctorId: String!
    medicines: [PrescriptionItem!]!
    totalCost: Float!
    status: PrescriptionStatus!
    notes: String
    dispensedAt: String
    createdAt: String!
    updatedAt: String!
  }

  enum PrescriptionStatus {
    PENDING
    DISERAHKAN
    CANCELLED
  }

  input PrescriptionItemInput {
    medicineId: ID!
    quantity: Int!
    dosage: String!
  }

  input CreatePrescriptionInput {
    visitId: String!
    patientId: String!
    doctorId: String!
    medicines: [PrescriptionItemInput!]!
    notes: String
  }

  type Query {
    getPrescription(id: ID!): Prescription
    getPrescriptionsByVisit(visitId: String!): [Prescription!]!
    getPrescriptionsByPatient(patientId: String!): [Prescription!]!
    getPrescriptionsByStatus(status: PrescriptionStatus!): [Prescription!]!
    getAllPrescriptions: [Prescription!]!
  }

  type Mutation {
    createPrescription(input: CreatePrescriptionInput!): Prescription!
    updatePrescriptionStatus(id: ID!, status: PrescriptionStatus!): Prescription!
    dispensePrescription(id: ID!): Prescription!
    cancelPrescription(id: ID!): Prescription!
  }
`;

module.exports = typeDefs;
