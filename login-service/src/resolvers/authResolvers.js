const Admin = require('../models/Admin');
const { generateToken, verifyToken, extractToken } = require('../utils/auth');

const authResolvers = {
    Query: {
        me: async (_, __, context) => {
            if (!context.admin) {
                throw new Error('Tidak terautentikasi');
            }
            return context.admin;
        },

        getAllAdmins: async (_, __, context) => {
            if (!context.admin || (context.admin.role !== 'SUPER_ADMIN' && context.admin.role !== 'ADMIN')) {
                throw new Error('Tidak memiliki akses');
            }
            return await Admin.find().select('-password');
        },

        getAdminById: async (_, { id }, context) => {
            if (!context.admin) {
                throw new Error('Tidak terautentikasi');
            }
            return await Admin.findById(id).select('-password');
        }
    },

    Mutation: {
        register: async (_, { input }) => {
            const { username, email, password, fullName, role } = input;

            // Check if username or email already exists
            const existingAdmin = await Admin.findOne({
                $or: [{ username }, { email }]
            });

            if (existingAdmin) {
                throw new Error('Username atau email sudah terdaftar');
            }

            // Validate password length
            if (password.length < 6) {
                throw new Error('Password minimal 6 karakter');
            }

            // Create new admin
            const admin = new Admin({
                username,
                email,
                password,
                fullName,
                role: role || 'ADMIN'
            });

            await admin.save();

            // Generate token
            const token = generateToken(admin);

            return {
                token,
                admin: {
                    id: admin._id,
                    username: admin.username,
                    email: admin.email,
                    fullName: admin.fullName,
                    role: admin.role,
                    isActive: admin.isActive,
                    createdAt: admin.createdAt
                }
            };
        },

        login: async (_, { input }) => {
            const { username, password } = input;

            // Find admin by username
            const admin = await Admin.findOne({ username });

            if (!admin) {
                return {
                    success: false,
                    message: 'Username atau password salah'
                };
            }

            // Check if account is active
            if (!admin.isActive) {
                return {
                    success: false,
                    message: 'Akun tidak aktif'
                };
            }

            // Verify password
            const isValidPassword = await admin.comparePassword(password);

            if (!isValidPassword) {
                return {
                    success: false,
                    message: 'Username atau password salah'
                };
            }

            // Update last login
            admin.lastLogin = new Date();
            await admin.save();

            // Generate token
            const token = generateToken(admin);

            return {
                success: true,
                message: 'Login berhasil',
                token,
                admin: {
                    id: admin._id,
                    username: admin.username,
                    email: admin.email,
                    fullName: admin.fullName,
                    role: admin.role,
                    isActive: admin.isActive,
                    lastLogin: admin.lastLogin,
                    createdAt: admin.createdAt
                }
            };
        },

        updateAdmin: async (_, { id, fullName, email, role }, context) => {
            if (!context.admin) {
                throw new Error('Tidak terautentikasi');
            }

            // Only SUPER_ADMIN can update roles
            if (role && context.admin.role !== 'SUPER_ADMIN') {
                throw new Error('Tidak memiliki akses untuk mengubah role');
            }

            const updateData = {};
            if (fullName) updateData.fullName = fullName;
            if (email) updateData.email = email;
            if (role) updateData.role = role;

            const admin = await Admin.findByIdAndUpdate(
                id,
                updateData,
                { new: true }
            ).select('-password');

            if (!admin) {
                throw new Error('Admin tidak ditemukan');
            }

            return admin;
        },

        changePassword: async (_, { oldPassword, newPassword }, context) => {
            if (!context.admin) {
                throw new Error('Tidak terautentikasi');
            }

            const admin = await Admin.findById(context.admin.id);

            if (!admin) {
                throw new Error('Admin tidak ditemukan');
            }

            // Verify old password
            const isValidPassword = await admin.comparePassword(oldPassword);

            if (!isValidPassword) {
                return {
                    success: false,
                    message: 'Password lama salah'
                };
            }

            // Validate new password
            if (newPassword.length < 6) {
                return {
                    success: false,
                    message: 'Password baru minimal 6 karakter'
                };
            }

            // Update password
            admin.password = newPassword;
            await admin.save();

            return {
                success: true,
                message: 'Password berhasil diubah'
            };
        },

        deactivateAdmin: async (_, { id }, context) => {
            if (!context.admin || context.admin.role !== 'SUPER_ADMIN') {
                throw new Error('Tidak memiliki akses');
            }

            const admin = await Admin.findByIdAndUpdate(
                id,
                { isActive: false },
                { new: true }
            ).select('-password');

            if (!admin) {
                throw new Error('Admin tidak ditemukan');
            }

            return admin;
        },

        activateAdmin: async (_, { id }, context) => {
            if (!context.admin || context.admin.role !== 'SUPER_ADMIN') {
                throw new Error('Tidak memiliki akses');
            }

            const admin = await Admin.findByIdAndUpdate(
                id,
                { isActive: true },
                { new: true }
            ).select('-password');

            if (!admin) {
                throw new Error('Admin tidak ditemukan');
            }

            return admin;
        }
    }
};

module.exports = authResolvers;
