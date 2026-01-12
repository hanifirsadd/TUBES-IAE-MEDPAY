const jwt = require('jsonwebtoken');

const generateToken = (admin) => {
    const jwtSecret = process.env.JWT_SECRET || 'hospital-management-system-jwt-secret-key-2026';
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';
    
    return jwt.sign(
        {
            id: admin._id,
            username: admin.username,
            email: admin.email,
            role: admin.role
        },
        jwtSecret,
        {
            expiresIn: jwtExpiresIn.trim() // Trim any whitespace that might cause issues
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
