import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import User from "../models/userModel.js";
import File from "../models/fileModel.js";  

const uploadDir = path.join(process.cwd(), "uploads");

export const homepage=(req,res)=>{
    res.render("home");
}
export const aboutpage=(req,res)=>{
    res.render("about");
}

export const mylogin=(req,res)=>{
    res.render("login", {
        message: req.query.message || ""
    });
}


export const showtemp=(req, res) => {
    res.send("working");

}
export const registration=(req,res)=>{
    res.render("registration",{
        message: req.query.message || ""
    });
}

export const dispdata=(req,res)=>{
    const {name,email}=req.body;
    res.render("success",{ 
        name,
        email
    });
   
};
export const submitdata=async (req,res)=>{
    const {name,email}=req.body;

    try{
        const user=new User({name,email});
        await user.save();
        res.redirect("/registration?message=User added successfully");

    }
    catch(error){
        console.error(error);
        res.send("Error saving data, Maybe email already exist");
    }

}
export const showdata=async(req,res)=>{
    const users=await User.find();
    res.render("showuser",{users});

}

export const deleteuser=async(req,res)=>{
    const userid=req.params.id;
    console.log("userid=",userid);
    await User.findByIdAndDelete(userid);
    res.redirect("/showuser");
}

export const updateuser=async(req,res)=>{
    const userid=req.params.id;
    await User.findByIdAndUpdate(userid,{name:'Asad khan'});
    res.redirect("/showuser");
}

export const registerUser = async (req, res) => {

    try {

        const { name, email, phone, specialization, qualifications, clinicAddress, experience, password, confirmPassword } = req.body;

        if (!name || !email || !phone || !specialization || !qualifications || !clinicAddress || !experience || !password || !confirmPassword) {
            return res.redirect("/registration?message=All fields are required");
        }

        if (password !== confirmPassword) {
            return res.redirect("/registration?message=Passwords do not match");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.redirect("/registration?message=Doctor with this email already exists");
        }

        const adminCount = await User.countDocuments({ role: "admin" });
        const userRole = adminCount === 0 ? "admin" : "doctor";

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            phone,
            specialization,
            qualifications,
            clinicAddress,
            experience,
            password: hashedPassword,
            role: userRole
        });

        await user.save();

        const successMessage = userRole === "admin"
            ? "Registration successful. First doctor created as admin. Please login."
            : "Registration successful. Please login.";

        res.redirect(`/login?message=${encodeURIComponent(successMessage)}`);

    } catch (error) {
        console.log(error);
        res.redirect("/registration?message=Registration failed. Try again.");
    }
};

export const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.redirect("/login?message=Invalid email or password");
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.redirect("/login?message=Invalid email or password");
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role || "user" // Default to user for legacy accounts.
            },
            "mySecretKey",
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, { httpOnly: true });
        console.log("hello profile page");
        res.redirect("/profile");

    } catch (error) {
        console.log(error);
        res.redirect("/login?message=Login failed. Try again.");
    }
};

export const profilePage = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        
        const user = await User.findById(userId);

        if (!user) {
            return res.redirect('/login');
        }

        const files = await File.find({ uploadedBy: userId }).sort({ uploadedAt: -1 });

        res.render("profile", {
            user,
            files,
            message: req.query.message || ""
        });
    } catch (error) {
        console.log(error);
        res.redirect('/login');
    }
};

export const uploadPage = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        
        const user = await User.findById(userId);

        if (!user) {
            return res.redirect('/login');
        }
        const files = await File.find({ uploadedBy: userId }).sort({ uploadedAt: -1 });

        res.render("upload", {
            user,
            files,
            message: req.query.message || ""
        });
    } catch (error) {
        console.log(error);
        res.redirect('/login');
    }
};

export const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.redirect('/profile?message=Please select a file to upload');
        }

        const userId = req.user.id || req.user._id;

        const fileRecord = new File({
            originalName: req.file.originalname,      // Original file name
            fileName: req.file.filename,               // New renamed file name
            fileSize: req.file.size,                   // File size in bytes
            mimeType: req.file.mimetype,               // File type (pdf, jpg, etc)
            uploadedBy: userId,                        // Who uploaded it
            filePath: req.file.path,                   // Where it's stored
            description: req.body.description || ""    // Optional description
        });

        await fileRecord.save();

        res.redirect('/upload?message=File uploaded and saved successfully');

    } catch (error) {
        console.log("Error uploading file:", error);
        res.redirect('/upload?message=Error uploading file. Please try again.');
    }
};

export const downloadFile = async (req, res) => {
    try {
        const filename = path.basename(req.params.filename);
        const userId = req.user.id || req.user._id;          
        const fileRecord = await File.findOne({ fileName: filename });

        if (!fileRecord) {
            return res.status(404).send("File not found");
        }

        if (fileRecord.uploadedBy.toString() !== userId.toString()) {
            return res.status(403).send("You don't have permission to download this file");
        }
        const filePath = path.join(uploadDir, filename);
        if (!fs.existsSync(filePath)) {
            return res.status(404).send("File not found on server");
        }

        res.download(filePath, fileRecord.originalName, err => {
            if (err) {
                console.error("Download error:", err);
                res.status(500).send("Unable to download file");
            }
        });
    } catch (error) {
        console.error("Download error:", error);
        res.status(500).send("Error downloading file");
    }
};

export const logoutUser = (req, res) => {

    res.clearCookie("token");

    res.redirect("/login");
};
