import dotenv from "dotenv";
import jwt from "jsonwebtoken";
dotenv.config();
console.log(process.env.JWT_SECRET);


const isAuthenticated = async (req, res, next) => {
    try {
        const isHeader = req.headers.authorization;
        if (!isHeader || !isHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "user not authenticated" });
        };

        const token = isHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.status(401).json({ message: "token not found" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export default isAuthenticated