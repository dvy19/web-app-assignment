
const express=require("express")

const router=express.Router()


const authMiddleware=require("../middleware/authMiddleware")

const upload=require("../middleware/upload")

const { createEvent}=require("../controllers/eventController")

router.post('/create-event' , authMiddleware , upload.single("banner") , createEvent)

module.exports=router