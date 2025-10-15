import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transport from "../config/nodeMailer.js";
import User from "../model/Auth.model.js";
const registerUser = async (req, res) => {
    try {
        const { name, email, password, gender, contact, dob } = req.body;
        console.log(name, email, password, gender, contact, dob);

        if (!name || !email || !password || !gender || !contact || !dob) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const genOTP = Math.floor(100000 + Math.random() * 900000);
        const isExpireOtp = Date.now() + 5 * 60 * 1000;


        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            gender,
            contact,
            dob,
            password: hashedPassword,
            otp: genOTP,
            otpExpiry: isExpireOtp,
        });
        const sendInfo = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: `please enter your otp`,
            text: `this is your otp ${genOTP} for signup`,
        }
        await transport.sendMail(sendInfo);
        await newUser.save();
        const token = jwt.sign(
            { userId: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const isVerifiedUser = async (req, res) => {
    let { email, otp } = req.body;
    try {
        if (!email || !otp) {
            return res.status(400).json({ message: "all fields are required" });
        }
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "user not existing" });
        };
        if (user.otp !== otp || user.otpExpiry < Date.now()) {
            return res.status(400).json({ message: "otp incorrect" });
        };
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();
        res.json({ message: "Email verified successfully!", data: user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const { name, contact, dob, } = req.body;
        if (!name || !contact || !dob) {
            return res.status(400).json({ message: "All fields are required" });
        }
        console.log(req.user);

        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        user.name = name;
        user.contact = contact;
        user.dob = dob;
        await user.save();
        res.json({ message: "User updated successfully", user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};


const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

export { deleteUser, isVerifiedUser, loginUser, registerUser, updateUser };

