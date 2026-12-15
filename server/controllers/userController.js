
import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Resume from "../models/Resume.js";
import nodemailer from "nodemailer";
import crypto from "crypto";

// ----------------------------------
// Shared Helpers
// ----------------------------------

const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const hashValue = (value) =>
    crypto.createHash("sha256").update(value).digest("hex");

const safeCompare = (a, b) => {
    const first = Buffer.from(a);
    const second = Buffer.from(b);

    return first.length === second.length &&
        crypto.timingSafeEqual(first, second);
};

// ----------------------------------
// Nodemailer Configuration
// ----------------------------------

const createMailer = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Gmail email configuration is missing");
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD.replace(/\s/g, "")
        }
    });
};

// ----------------------------------
// Send Password Reset Email
// ----------------------------------

const sendPasswordResetEmail = async (to, otp) => {
    const transporter = createMailer();

    const mailOptions = {
        from: `"Resume Builder" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Your Resume Builder Password Reset Code",

        text: `Your password reset OTP is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 500px;
                margin: auto;
                padding: 25px;
                border: 1px solid #eee;
                border-radius: 12px;
            ">

                <h2 style="color: #111827;">
                    Password Reset
                </h2>

                <p style="color: #555;">
                    Use this verification code to reset your Resume Builder password.
                </p>

                <div style="
                    font-size: 30px;
                    font-weight: bold;
                    letter-spacing: 8px;
                    color: #16a34a;
                    padding: 20px 0;
                ">
                    ${otp}
                </div>

                <p style="color: #666;">
                    This code expires in 5 minutes.
                </p>

                <p style="color: #999; font-size: 12px;">
                    If you did not request this code, you can ignore this email.
                </p>

            </div>
        `
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("OTP email sent successfully:", info.messageId);

    return info;
};

// ----------------------------------
// Register User
// POST: /api/users/register
// ----------------------------------

export const registerUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        const email = normalizeEmail(req.body.email);

        if (!name?.trim() || !email || !password) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email,
            password: hashedPassword
        });

        const token = generateToken(newUser._id);

        return res.status(201).json({
            message: "User created successfully",
            token,
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Unable to register user"
        });
    }
};

// ----------------------------------
// Login User
// POST: /api/users/login
// ----------------------------------

export const loginUser = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.comparePassword(password)) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Unable to login"
        });
    }
};

// ----------------------------------
// Forgot Password - Send OTP
// POST: /api/users/forgot-password
// ----------------------------------

export const forgotPassword = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);

        if (!email) {
            return res.status(400).json({
                message: "Email address is required"
            });
        }

        const genericMessage =
            "If an account exists for this email, a verification code will be sent.";

        const user = await User.findOne({ email });

        // Do not reveal whether an email is registered.
        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        const now = Date.now();
        const cooldown = 60 * 1000;

        // 60-second resend cooldown
        if (
            user.resetOtpLastSentAt &&
            now - user.resetOtpLastSentAt.getTime() < cooldown
        ) {
            return res.status(429).json({
                message: "Please wait before requesting another OTP."
            });
        }

        // Generate 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Store OTP hash instead of original OTP
        user.resetOtpHash = hashValue(otp);
        user.resetOtpExpiresAt = new Date(now + 5 * 60 * 1000);
        user.resetOtpAttempts = 0;
        user.resetOtpLastSentAt = new Date(now);

        // Invalidate previous reset token
        user.resetTokenHash = null;
        user.resetTokenExpiresAt = null;

        await user.save();

        try {
            // Send OTP using Nodemailer
            await sendPasswordResetEmail(user.email, otp);

        } catch (mailError) {
            console.error(
                "OTP email delivery failed:",
                mailError.message
            );

            // Clear OTP if email delivery fails
            user.resetOtpHash = null;
            user.resetOtpExpiresAt = null;
            user.resetOtpAttempts = 0;
            user.resetOtpLastSentAt = null;

            await user.save();

            return res.status(503).json({
                message: "Unable to send verification email. Please try again later."
            });
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            message: "Unable to process password reset request"
        });
    }
};

// ----------------------------------
// Verify OTP
// POST: /api/users/verify-reset-otp
// ----------------------------------

export const verifyResetOTP = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);

        const otp =
            typeof req.body.otp === "string"
                ? req.body.otp.trim()
                : "";

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "Enter a valid 6-digit OTP"
            });
        }

        const user = await User.findOne({ email });

        if (!user || !user.resetOtpHash) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        // Check OTP expiration
        if (
            !user.resetOtpExpiresAt ||
            user.resetOtpExpiresAt.getTime() < Date.now()
        ) {
            user.resetOtpHash = null;
            user.resetOtpExpiresAt = null;
            user.resetOtpAttempts = 0;

            await user.save();

            return res.status(400).json({
                message: "OTP has expired. Please request a new one."
            });
        }

        // Maximum 5 attempts
        if (user.resetOtpAttempts >= 5) {
            user.resetOtpHash = null;
            user.resetOtpExpiresAt = null;
            user.resetOtpAttempts = 0;

            await user.save();

            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        const submittedHash = hashValue(otp);

        if (!safeCompare(user.resetOtpHash, submittedHash)) {
            user.resetOtpAttempts += 1;

            await user.save();

            return res.status(400).json({
                message: "Invalid OTP. Please try again."
            });
        }

        // OTP is single-use
        user.resetOtpHash = null;
        user.resetOtpExpiresAt = null;
        user.resetOtpAttempts = 0;

        // Generate temporary reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetTokenHash = hashValue(resetToken);

        // Reset token expires in 10 minutes
        user.resetTokenExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save();

        return res.status(200).json({
            message: "Email verified successfully",
            resetToken
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        return res.status(500).json({
            message: "Unable to verify OTP"
        });
    }
};

// ----------------------------------
// Reset Password
// POST: /api/users/reset-password
// ----------------------------------

export const resetPassword = async (req, res) => {
    try {
        const {
            resetToken,
            newPassword,
            confirmPassword
        } = req.body;

        if (!resetToken || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        const tokenHash = hashValue(resetToken);

        const user = await User.findOne({
            resetTokenHash: tokenHash,
            resetTokenExpiresAt: {
                $gt: new Date()
            }
        });

        if (!user) {
            return res.status(400).json({
                message: "Reset session is invalid or expired. Please start again."
            });
        }

        // Update password
        user.password = await bcrypt.hash(newPassword, 10);

        // Invalidate reset token and OTP state
        user.resetTokenHash = null;
        user.resetTokenExpiresAt = null;
        user.resetOtpHash = null;
        user.resetOtpExpiresAt = null;
        user.resetOtpAttempts = 0;
        user.resetOtpLastSentAt = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            message: "Unable to reset password"
        });
    }
};

// ----------------------------------
// Get User Data
// GET: /api/users/data
// ----------------------------------

export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("-password -resetOtpHash -resetTokenHash");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({ user });

    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            message: "Unable to retrieve user"
        });
    }
};

// ----------------------------------
// Get User Resumes
// GET: /api/users/resumes
// ----------------------------------

export const getUserResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({
            userId: req.userId
        });

        return res.status(200).json({ resumes });

    } catch (error) {
        console.error("Get resumes error:", error);

        return res.status(500).json({
            message: "Unable to retrieve resumes"
        });
    }
};
