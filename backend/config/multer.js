import multer, { memoryStorage } from 'multer';

const memStorage = multer.memoryStorage();

export const upload = multer({
    storage: memStorage,

    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        }
        else {
            cb("only images are allowed", false)
        }
    },

    limits: {
        fileSize: 5242880
    }
})