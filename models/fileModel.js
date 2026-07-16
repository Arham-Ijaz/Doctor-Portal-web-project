import mongoose from "mongoose";
const fileSchema = new mongoose.Schema(
    {
        originalName: {
            type: String,
            required: true
        },
        
        fileName: {
            type: String,
            required: true
        },
        
        fileSize: {
            type: Number,
            required: true
        },
        
        mimeType: {
            type: String,
            required: true
        },
        
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",  
            required: true
        },
        
        uploadedAt: {
            type: Date,
            default: Date.now
        },
        
        filePath: {
            type: String,
            required: true
        },
        
        description: {
            type: String,
            default: ""
        }
    }
);

const File = mongoose.model("File", fileSchema);

export default File;
