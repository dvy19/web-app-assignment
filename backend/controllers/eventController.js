
const {Event}=require("../models/event")
const LandingPage = require("../models/event");


createEvent=async(req , res)=>{

    try{

        console.log("Authenticated User:", req.user);

        console.log(req.body)

            const{name, description, category , date, startTime , endTime , eventType , venue, location ,
            meetingLink , organizerName , contactEmail , contactPhone , status}= req.body;

        
            const organizer = req.user.organizationId;


            const banner = req.file ? req.file.path : null;



            const event=await Event.create({

                name, description, category , date, startTime , endTime , eventType , venue, location ,
                meetingLink , organizerName , contactEmail , contactPhone , status , organizer ,banner 

            });

            res.status(201).json({
                message:"event created",
                event
            })


        
    }
    catch(err){
        console.log(err)
    }
}

const getEvents = async (req, res) => {
    try {

        const { status } = req.query;

        const filter={}

        filter.status=status

        const events = await Event.find(filter)
            .sort({ date: 1 });

        return res.status(200).json({
            success: true,
            message: "Events fetched successfully",
            count: events.length,
            events
        });

    } catch (err) {
        console.log("Get Events Error:", err);

        
    }
};

const getMyEvents=async()=>{

    try{

        
        const organizer=req.user.organizationId;

        const events=await Event.find({organizer})
        .sort({date:1})

        return res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (err) {
        console.log(err);
    }
}


const createLandingPage = async (req, res) => {

    try {

        const { eventId } = req.params;
        const { template, config } = req.body;

        
        if (!template || !config) {
            return res.status(400).json({
                success: false,
                message: "Template and configuration are required"
            });
        }

        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const existingPage = await LandingPage.findOne({
            event: eventId
        });

        if (existingPage) {
            return res.status(409).json({
                success: false,
                message: "Landing page already exists for this event"
            });
        }

        const landingPage = await LandingPage.create({
            event: eventId,
            template,
            config,
            isPublished: false
        });

        return res.status(201).json({
            success: true,
            message: "Landing page created successfully",
            landingPage
        });

    } 
    catch (error) {
        console.error("Create Landing Page Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};




module.exports={createEvent , getEvents , getMyEvents , createLandingPage}