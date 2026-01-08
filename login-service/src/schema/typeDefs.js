const typeDefs = `
    type Admin {
        id: ID!
        username: String!
        email: String!
        fullName: String!
        role: Role!
        isActive: Boolean!
        lastLogin: String
        createdAt: String!
    }

    enum Role {
        SUPER_ADMIN
        ADMIN
        BILLING_STAFF
        PHARMACY_STAFF
    }

    type AuthPayload {
        token: String!
        admin: Admin!
    }

    type LoginResponse {
        success: Boolean!
        message: String!
        token: String
        admin: Admin
    }

    input RegisterInput {
        username: String!
        email: String!
        password: String!
        fullName: String!
        role: Role
    }

    input LoginInput {
        username: String!
        password: String!
    }

    type Query {
        me: Admin
        getAllAdmins: [Admin!]!
        getAdminById(id: ID!): Admin
    }

    type Mutation {
        register(input: RegisterInput!): AuthPayload!
        login(input: LoginInput!): LoginResponse!
        updateAdmin(id: ID!, fullName: String, email: String, role: Role): Admin!
        changePassword(oldPassword: String!, newPassword: String!): LoginResponse!
        deactivateAdmin(id: ID!): Admin!
        activateAdmin(id: ID!): Admin!
    }
`;

module.exports = typeDefs;
