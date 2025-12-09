import dotenv from "dotenv"
import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"
import nodecrypt from "node:crypto"
import { database } from "../Config/Db.js"
import { sendMail, sendMailForPasswordReset } from "../services/NodeMailer.js"
dotenv.config()


const singUp = async (req, res) => {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            })
        }

        const existingUser = await database.collection("users").findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already in use"
            })
        }


        const hashedPassword = nodecrypt.createHash("sha256").update(password).digest("hex")

        const newOtp = (100000 + Math.random() * 900000).toFixed(0);
        const newUser = {
            username,
            email,
            password: hashedPassword,
            isVerified: false,
            otp: newOtp,
            createdAt: new Date()
        }
        await sendMail(email, newOtp)

        await database.collection("users").insertOne(newUser)


        res.status(201).json({
            success: true,
            message: "User Registered Successfully"
        })
    } catch (err) {
        res.status(500).json({
            success: false,
            message: `Internal Server Error ${err.message}`
        })
    }
}

const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        const user = await database.collection("users").findOne({ email })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or otp"
            })
        }

        if (user.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or otp"
            })
        }

        await database.collection("users").updateOne({ email }, { $set: { isVerified: true }, $unset: { otp: "" } })

        res.status(200).json({
            success: true,
            message: "Email Verified Successfully"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Internal Server Error ${error.message}`
        })
    }
}

const singin = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }


        const user = await database.collection("users").findOne({ email })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        if (!user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Please verify your email to login"
            })
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" })
        const hashedPassword = nodecrypt.createHash("sha256").update(password).digest("hex")
        if (user.password !== hashedPassword) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        res.status(200).json({
            success: true,
            message: "User Signed In Successfully",
            token
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Internal Server Error ${error.message}`
        })
    }
}

const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await database.collection("users").findOne({ email });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User not found"
            });
        }

        // eta new temporary password banachhi
        const newPassword = (100000 + Math.random() * 900000).toFixed(0);

        const hashedPassword = nodecrypt
            .createHash("sha256")
            .update(newPassword)
            .digest("hex");

        await database
            .collection("users")
            .updateOne({ email }, { $set: { password: hashedPassword } });

    
        await sendMailForPasswordReset(email, newPassword);

        return res.status(200).json({
            success: true,
            message: "A new password has been sent to your email"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Internal Server Error ${error.message}`
        });
    }
};


const profile = async (req, res) => {
    try {
        const userId = req.user?.id
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Bad Request: user id missing in token"
            })
        }

        const user = await database.collection("users").findOne({ _id: new ObjectId(userId) })
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        // remove sensitive fields
        const { password, otp, ...safeUser } = user

        res.status(200).json({
            success: true,
            message: "User Profile Fetched Successfully",
            user: safeUser
        })
    } catch (error) {
        console.error("Profile error:", error)
        res.status(500).json({
            success: false,
            message: `Internal Server Error ${error.message}`
        })
    }
}

export { forgetPassword, profile, singin, singUp, verifyEmail }
