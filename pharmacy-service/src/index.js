require('dotenv').config();
const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginLandingPageLocalDefault } = require('@apollo/server/plugin/landingPage/default');
const cors = require('cors');
const connectDB = require('./config/database');
const typeDefs = require('./schema/typeDefs');
const resolvers = require('./resolvers/pharmacyResolvers');

const app = express();
const PORT = process.env.PORT || 4002;

// Connect to database
connectDB();

// Apollo Server setup
const server = new ApolloServer({
  typeDefs,
  resolvers,
  introspection: true,
  plugins: [
    ApolloServerPluginLandingPageLocalDefault({ embed: true })
  ]
});

async function startServer() {
  await server.start();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'OK',
      service: 'Pharmacy Service',
      timestamp: new Date().toISOString()
    });
  });

  // GraphQL endpoint
  app.use('/graphql', expressMiddleware(server));

  app.listen(PORT, () => {
    console.log(`💊 Pharmacy Service running on http://localhost:${PORT}`);
    console.log(`📡 GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });
}

startServer().catch((error) => {
  console.error('❌ Error starting server:', error);
  process.exit(1);
});
