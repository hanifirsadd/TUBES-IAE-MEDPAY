const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginLandingPageLocalDefault } = require('@apollo/server/plugin/landingPage/default');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const typeDefs = require('./schema/typeDefs');
const authResolvers = require('./resolvers/authResolvers');
const { verifyToken, extractToken } = require('./utils/auth');
const Admin = require('./models/Admin');

const app = express();
const PORT = process.env.PORT || 4003;

// Connect to MongoDB
mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/auth_db')
    .then(() => console.log('✅ Terhubung ke Auth Database'))
    .catch(err => console.error('❌ Error koneksi MongoDB:', err));

// Context function for authentication
const context = async ({ req }) => {
    const authHeader = req.headers.authorization || '';
    const token = extractToken(authHeader);
    
    if (!token) {
        return { admin: null };
    }
    
    try {
        const decoded = verifyToken(token);
        const admin = await Admin.findById(decoded.id).select('-password');
        return { admin };
    } catch (error) {
        return { admin: null };
    }
};

// Apollo Server setup
const server = new ApolloServer({
    typeDefs,
    resolvers: authResolvers,
    introspection: true,
    plugins: [
        ApolloServerPluginLandingPageLocalDefault({ embed: true })
    ]
});

const startServer = async () => {
    await server.start();

    // Middleware
    app.use(cors());
    app.use(express.json());

    // Health check endpoint
    app.get('/health', (req, res) => {
        res.json({
            status: 'OK',
            service: 'Login Service',
            timestamp: new Date().toISOString(),
            database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
        });
    });

    // GraphQL endpoint with context
    app.use('/graphql', expressMiddleware(server, {
        context
    }));
    
    app.listen(PORT, () => {
        console.log(`🚀 Login Service berjalan di http://localhost:${PORT}`);
        console.log(`📡 GraphQL endpoint: http://localhost:${PORT}/graphql`);
    });
};

startServer().catch(error => {
    console.error('❌ Error starting server:', error);
    process.exit(1);
});
