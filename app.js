
import express from "express"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"
import webroutes from "./routes/webroutes.js"
import mongoose from "mongoose";
import conndb from "./models/db.js"
import cookieParser from "cookie-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const app= express();
const PORT=3000;

 conndb();

app.set("view engine","ejs");

app.use(express.static("public"));
app.use("/uploads", express.static(uploadDir));

app.use(express.urlencoded({extended:true}))

app.use(cookieParser());



app.use("/", webroutes)

app.listen(PORT,()=>{
    console.log(`Server is runing on ${PORT}`)
})