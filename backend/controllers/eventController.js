
const { createElement } = require("react");
const {Event}=require("../models/event")

createEvent=async(req , res)=>{

    try{

            const{name, description, category , date, startTime , endTime , eventType , venue, location ,
            meetingLink , organizerName , contactEmail , contactPhone , status}= req.body;

        
            const organizer=req.user.userId;

            const banner = req.file ? req.file.path : null;



            const event=await Event.create({

                name, description, category , date, startTime , endTime , eventType , venue, location ,
                meetingLink , organizerName , contactEmail , contactPhone , status , organizer ,banner 

            });

            res.status(201).json({
                message:"event created",
                Event
            })


        
    }
    catch(err){
        console.log(err)
    }
}

module.exports={createEvent}