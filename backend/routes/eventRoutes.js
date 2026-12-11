
const express=require("express")

const router=express.Router()


const authMiddleware=require("../middleware/authMiddleware")

const upload=require("../middleware/upload")

const { createEvent , 
    getEvents , 
    getMyEvents , 
    createLandingPage , 
    getAnEvent , 
    getPublicLandingPage , 
    createForm , 
    getFormByEvent , 
    createTicket,
    getEventStats
}
    =require("../controllers/eventController")

router.post('/create-event' , authMiddleware , upload.single("banner") , createEvent)

router.get("/get-events/:status" , getEvents)

router.get("/get-my-events" , authMiddleware , getMyEvents)

router.post('/create-landing-page/:eventId' , authMiddleware , createLandingPage )

router.get("/public/:slug", getAnEvent);

router.get("/public-landing/:slug", getPublicLandingPage);

router.post('/create-form' , authMiddleware , createForm)

router.get("/get-form-by-event/:eventId" , getFormByEvent)

router.post("/book" , createTicket)

router.get('/event-stats' , authMiddleware , getEventStats)




module.exports=router