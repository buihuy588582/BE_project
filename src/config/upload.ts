import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + ext);
    }
});

//  VALIDATE MIME + EXTENSION
const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
    const allowedMime = ["image/", "application/pdf"];
    const allowedExt = [".png", ".jpg", ".jpeg", ".pdf"];

    const ext = path.extname(file.originalname).toLowerCase();

    const isMimeValid = allowedMime.some(type =>
        file.mimetype.startsWith(type)
    );

    const isExtValid = allowedExt.includes(ext);

    if (isMimeValid && isExtValid) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type"));
    }
};

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
});