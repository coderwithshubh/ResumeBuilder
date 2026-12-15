
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            select: false
        },

        // Password reset OTP security fields
        resetOtpHash: {
            type: String,
            default: null,
            select: false
        },

        resetOtpExpiresAt: {
            type: Date,
            default: null,
            select: false
        },

        resetOtpAttempts: {
            type: Number,
            default: 0,
            select: false
        },

        resetOtpLastSentAt: {
            type: Date,
            default: null,
            select: false
        },

        // Temporary one-time reset token
        resetTokenHash: {
            type: String,
            default: null,
            select: false
        },

        resetTokenExpiresAt: {
            type: Date,
            default: null,
            select: false
        }
    },
    {
        timestamps: true
    }
);

// Explicit unique email index
UserSchema.index({ email: 1 }, { unique: true });

// Compare entered password with stored bcrypt hash
UserSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const User =
    mongoose.models.User ||
    mongoose.model("User", UserSchema);

export default User;
