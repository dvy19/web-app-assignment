
const express=require("express")

const router=express.Router()


const authMiddleware=require("../middleware/authMiddleware")

const upload=require("../middleware/upload")

const { register, login}=require("../controllers/authController")

router.post("/register"  , upload.single("logo") , register)

router.post("/login" , login)


module.exports=router
