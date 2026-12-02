
import AdminController from "../models/admin.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const LoginController = {
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            const admin = await AdminController.findOne({ email });

            if (!admin) {
                return res.status(401).json({
                    message: "Invalid credentials"
                });
            }

            const isMatch = await bcrypt.compare(
                password,
                admin.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid credentials"
                });
            }

            const token = jwt.sign(
                { id: admin._id, role: "admin" },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            return res.status(200).json({
                message: "Login successful",
                admin: {
                    id: admin._id,
                    username: admin.username
                },
                token
            });

        } catch (error) {
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    , 
    register: async (req, res) => {
    try {
        // Static admin data
        const username = "Admin";
        const email = "admin@example.com";
        const password = "admin123";

        const existingAdmin = await AdminController.findOne({
            email
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Admin already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newAdmin = await AdminController.create({
            username,
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "Admin registered successfully",
            admin: {
                id: newAdmin._id,
                username: newAdmin.username,
                email: newAdmin.email
            }
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
}

};

export default LoginController;
