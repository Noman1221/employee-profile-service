import dotenv from "dotenv";
import express from "express";
import connectDB from "./config/Database.js";
import router from "./routes/Auth.route.js";

dotenv.config();
connectDB()

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "API is running..." });
})

app.use("/api/auth", router)

const port = process.env.PORT;
app.listen(port, () => {
    console.log(`app listen on port ${port}`);
});

