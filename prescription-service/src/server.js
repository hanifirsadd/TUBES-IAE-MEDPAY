const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { ApolloServerPluginLandingPageGraphQLPlayground } = require('apollo-server-core');
const connectDB = require('./config/database');
const typeDefs = require('./schema/prescriptionSchema');
const resolvers = require('./resolvers/prescriptionResolvers');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to database
connectDB();

// Create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => {
    return { req };
  },
  formatError: (error) => {
    console.error('GraphQL Error:', error.message);
    return error;
  },
  introspection: true,
  plugins: [
    ApolloServerPluginLandingPageGraphQLPlayground()
  ]
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'prescription-service' });
});

const PORT = process.env.PORT || 4004;

// Start server
async function startServer() {
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  app.listen(PORT, () => {
    console.log(`🚀 Prescription Service ready at http://localhost:${PORT}${server.graphqlPath}`);
  });
}

startServer();

module.exports = app;
