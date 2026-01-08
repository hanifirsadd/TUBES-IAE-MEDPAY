const jwt = require('jsonwebtoken');

const generateToken = (admin) => {
    return jwt.sign(
        {
            id: admin._id,
            username: admin.username,
            email: admin.email,
            role: admin.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        }
    );
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw new Error('Token tidak valid');
    }
};

const extractToken = (authHeader) => {
    if (!authHeader) return null;
    
    // Format: "Bearer TOKEN"
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
        return parts[1];
    }
    
    return null;
};

module.exports = {
    generateToken,
    verifyToken,
    extractToken
};
