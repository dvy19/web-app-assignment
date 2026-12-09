
const {Event , FormSchema}=require("../models/event")
const {LandingPage} = require("../models/event");

const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

module.exports = generateSlug;

createEvent=async(req , res)=>{

    try{

        console.log("Authenticated User:", req.user);

        console.log(req.body)

            const{name, description, category , date, startTime , endTime , eventType , venue, location ,
            meetingLink , organizerName , contactEmail , contactPhone , status}= req.body;

        
            const organizer = req.user.organizationId;


            const banner = req.file ? req.file.path : null;

            let slug=generateSlug(name)
            let count=1;
            let finalSlug=slug;

            let existingSlug = await Event.findOne({slug :slug})

            if(existingSlug){
                finalSlug=`${slug}-${count}`;
                count++
            }

            console.log(finalSlug)

            const event=await Event.create({

                name, description, category , date, startTime , endTime , eventType , venue, location ,
                meetingLink , organizerName , contactEmail , contactPhone , status , organizer ,banner, slug:finalSlug 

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

const getMyEvents=async(req,res)=>{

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

const getAnEvent=async(req,res)=>{

    try{

        const {slug}=req.params;

        const event=await Event.findOne({slug:slug});

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event rendered successfully",
            event
        });
    }
    catch(err){
        console.log(err)

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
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


const getPublicLandingPage = async (req, res) => {
    try {

        const { slug } = req.params;
        console.log(slug)

        const event = await Event.findOne({
            slug,
            
        });

        if (!event) {
            console.log("no event")

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const landingPage = await LandingPage.findOne({
            event: event._id,
        });

        if (!landingPage) {
            console.log("no landing")

            return res.status(404).json({
                message: "Landing page not found"
            });

        }

        return res.status(200).json({
            success: true,

            event,

            landingPage: {
                template: landingPage.template,
                config: landingPage.config
            }
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};




const createForm = async (req, res) => {

    try {

        console.log(req.body)

        const user=req.user.organizationId;


        //const eventId=req.params
        //console.log(eventId)

        console.log(user)

        const { title, description, fields  , eventId} = req.body;

        if (!title || !Array.isArray(fields) || fields.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Title and fields are required"
            });
        }

        const form = await FormSchema.create({
            title,
            description,
            fields,
            createdBy: user,
            event:eventId
        });

        return res.status(201).json({
            success: true,
            message: "Form created successfully",
            form
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to create form"
        });
    }
};





module.exports={createEvent , getEvents , getMyEvents , createLandingPage , getAnEvent , getPublicLandingPage , createForm}