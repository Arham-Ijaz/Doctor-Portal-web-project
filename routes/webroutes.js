import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import {uploadPage, profilePage, registerUser, loginUser, logoutUser, mylogin, homepage, aboutpage, registration, showtemp, showdata, deleteuser, updateuser, uploadFile, downloadFile} from "../controllers/webController.js"
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/roleMiddleware.js";
const router=express.Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const safeName = `${Date.now()}_${file.originalname.replace(/\s+/g, "_")}`;
        cb(null, safeName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 }
});

router.get("/",homepage);
router.get("/about",aboutpage);
router.get("/registration",registration);
router.get("/login",mylogin);

router.get("/profile", authMiddleware, profilePage);
router.get("/upload", authMiddleware, uploadPage);

router.get("/showuser", authMiddleware, requireRole("admin"), showdata);
router.get("/search-user", authMiddleware, requireRole("admin"), showdata);
router.post("/delete-user/:id", authMiddleware, requireRole("admin"), deleteuser);
router.post("/update-user/:id", authMiddleware, requireRole("admin"), updateuser);

router.post("/registration", registerUser);
router.post("/login", loginUser);
router.get("/logout", logoutUser);

router.post("/upload", authMiddleware, upload.single("uploadFile"), uploadFile);
router.get("/download/:filename", authMiddleware, downloadFile);

export default router;
