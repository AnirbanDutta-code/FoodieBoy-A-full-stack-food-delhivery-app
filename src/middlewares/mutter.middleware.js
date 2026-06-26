import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp")
  },
  filename: function (req, file, cb) {
    const ogname = file.originalname

    cb(null, ogname.trim())
  }
})

export const Upload = multer({
  storage
})