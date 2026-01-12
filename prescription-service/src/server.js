const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginLandingPageLocalDefault } = require('@apollo/server/plugin/landingPage/default');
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
  formatError: (error) => {
    console.error('GraphQL Error:', error.message);
    return error;
  },
  introspection: true,
  plugins: [
    ApolloServerPluginLandingPageLocalDefault({ embed: true })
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

  // Apply Apollo middleware
  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => ({ req })
    })
  );

  app.listen(PORT, () => {
    console.log(`🚀 Prescription Service berjalan di http://localhost:${PORT}`);
    console.log(`📡 GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });
}

startServer();

module.exports = app;
