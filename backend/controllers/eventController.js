
const {Event , FormSchema , Ticket , EventStats , LandingPage}=require("../models/event")

const mongoose=require("mongoose")

const {sendEmail}=require('../services/emailService')

const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};


createEvent=async(req , res)=>{

    try{

        //console.log("Authenticated User:", req.user);

        //console.log(req.body)

        const{
            name, 
            description, 
            category , 
            date, 
            startTime , 
            endTime , 
            eventType , 
            venue, 
            location ,
            meetingLink , 
            organizerName , 
            contactEmail , 
            contactPhone , 
            status , 
            seatsAvailable, 
            seatsLeft, 
            registrationStart, 
            registrationEnd ,  
            ticketCategories
        }
            = req.body;

        /*
        as per the cookie configuration
        const accessToken = jwt.sign(
                { organizationId: organization._id },
        */
        const organizer = req.user.organizationId;

        if(!organizer){
            return res.status(401).json(
                {
                    message:"only registered oranization can create event. "
                }
            )
        }



        const banner = req.file ? req.file.path : null;

        let slug=generateSlug(name)
        let count=1;
        let finalSlug=slug;

        let existingSlug = await Event.findOne({slug :slug})

        if(existingSlug){
            finalSlug=`${slug}-${count}`;
            count++
        }

        //console.log(finalSlug)

        let parsedTickets;

        if (typeof ticketCategories === 'string') {
            parsedTickets = JSON.parse(ticketCategories);
        }
        else {
            parsedTickets = ticketCategories;
        }

        
        

        const formattedTickets = parsedTickets.map(ticket => ({
                name: ticket.name,
                quantity: Number(ticket.quantity),
                quantityLeft: Number(ticket.quantity)
        }));

        const event=await Event.create({

            name, description, category , date, startTime , endTime , eventType , venue, location ,
            meetingLink , organizerName , contactEmail , contactPhone , status , organizer ,banner, slug:finalSlug  , ticketCategories:formattedTickets , registrationStart, registrationEnd, seatsLeft, seatsAvailable

        });

        await EventStats.findOneAndUpdate(
                { organizer: organizer },
                {
                    $inc: {
                        totalEvents: 1,
                        upcomingEvents: 1
                    }
                },
                {
                    upsert: true,
                    new: true,
                    setDefaultsOnInsert: true
                }
            );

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

        if(!events){
            return res.status(400).json({
                message:"no events found."
            })
        }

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

const getEventStats = async (req, res) => {
    try {

        console.log(req.user)

        const organizer = req.user.organizationId;


        const stats = await EventStats.findOne({organizer});

        if (!stats) {
            return res.status(200).json({
                totalEvents: 0,
                upcomingEvents: 0,
                liveEvents: 0,
                pastEvents: 0
            });
        }

        return res.status(200).json({
            totalEvents: stats.totalEvents,
            upcomingEvents: stats.upcomingEvents,
            liveEvents: stats.liveEvents,
            pastEvents: stats.pastEvents
        });

    } catch (error) {
        console.error("Get Event Stats Error:", error);

        return res.status(500).json({
            message: "Failed to fetch event statistics"
        });
    }
};


const createTicket = async (req, res) => {

    const session = await mongoose.startSession();

    try {
        const {
            eventId,
            ticketCategory,
            quantity,
            registrationDetails
        } = req.body;

        // 1. Basic validation
        if (
            !eventId ||
            !ticketCategory ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 1 ||
            !mongoose.Types.ObjectId.isValid(eventId) ||
            !mongoose.Types.ObjectId.isValid(ticketCategory)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking details."
            });
        }

        if (
            !registrationDetails ||
            typeof registrationDetails !== "object" ||
            Array.isArray(registrationDetails)
        ) {
            return res.status(400).json({
                success: false,
                message: "Registration details are required."
            });
        }

        

        let createdTicket;

        await session.withTransaction(async () => {

            // 2. Find event
            const event = await Event.findById(eventId).session(session);

            if (!event) {
                throw new Error("EVENT_NOT_FOUND");
            }

            // 3. Check registration dates
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            /*
            if (event.registrationStart) {
                const startDate = new Date(event.registrationStart);
                startDate.setHours(0, 0, 0, 0);

                if (today < startDate) {
                    throw new Error("REGISTRATION_NOT_STARTED");
                }
            }
                */

            if (event.registrationEnd) {
                const endDate = new Date(event.registrationEnd);
                endDate.setHours(0, 0, 0, 0);

                if (today > endDate) {
                    throw new Error("REGISTRATION_ENDED");
                }
            }

            // 4. Verify ticket category belongs to event
            const category = event.ticketCategories.find(
                ticket => ticket._id.toString() === ticketCategory
            );

            if (!category) {
                throw new Error("INVALID_TICKET_CATEGORY");
            }

            if (category.quantityLeft < Number(quantity)) {
                throw new Error("INSUFFICIENT_TICKETS");
            }

            // 5. Fetch registration form
            const form = await FormSchema.findOne({
                event: eventId
            }).session(session);

            if (!form) {
                throw new Error("FORM_NOT_FOUND");
            }

            // 6. Validate dynamic registration fields
            const submittedFieldIds = Object.keys(registrationDetails);

            const validFieldIds = form.fields.map(field => field.id);

            const invalidFields = submittedFieldIds.filter(
                id => !validFieldIds.includes(id)
            );

            if (invalidFields.length > 0) {
                throw new Error("INVALID_FORM_FIELDS");
            }

            for (const field of form.fields) {
                const value = registrationDetails[field.id];

                // Required field validation
                if (field.required) {
                    const empty =
                        value === undefined ||
                        value === null ||
                        value === "" ||
                        (Array.isArray(value) && value.length === 0);

                    if (empty) {
                        throw new Error(`REQUIRED_FIELD:${field.label}`);
                    }
                }

                if (value === undefined || value === null || value === "") {
                    continue;
                }

                // Text fields
                if (
                    ["text", "email", "textarea"].includes(field.type) &&
                    typeof value !== "string"
                ) {
                    throw new Error(`INVALID_FIELD_TYPE:${field.label}`);
                }

                // Number fields
                if (
                    field.type === "number" &&
                    (typeof value !== "number" || !Number.isFinite(value))
                ) {
                    throw new Error(`INVALID_FIELD_TYPE:${field.label}`);
                }

                // Checkbox fields
                if (
                    field.type === "checkbox" &&
                    (
                        !Array.isArray(value) ||
                        value.some(option => !field.options.includes(option))
                    )
                ) {
                    throw new Error(`INVALID_FIELD_TYPE:${field.label}`);
                }

                // Dropdown fields
                if (
                    ["dropdown", "select"].includes(field.type) &&
                    (
                        typeof value !== "string" ||
                        !field.options.includes(value)
                    )
                ) {
                    throw new Error(`INVALID_FIELD_TYPE:${field.label}`);
                }
            }

            // 7. Atomically decrement ticket inventory
            const updatedEvent = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    ticketCategories: {
                        $elemMatch: {
                            _id: ticketCategory,
                            quantityLeft: {
                                $gte: Number(quantity)
                            }
                        }
                    }
                },
                {
                    $inc: {
                        "ticketCategories.$.quantityLeft": -Number(quantity)
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedEvent) {
                throw new Error("INSUFFICIENT_TICKETS");
            }

            // 8. Create ticket booking
            const ticket = new Ticket({
                event: eventId,
                ticketCategory,
                quantity: Number(quantity),
                registrationDetails,
                bookingStatus: "confirmed"
            });

            await ticket.save({ session });

            createdTicket = ticket;
        });

        await sendEmail({
            to: "maahi311204@gmail.com",
            subject: "Event Registration Confirmed",

            html: `
                <h2>Registration Successful!</h2>
                <p>Hello rohan,</p>
                <p>Your registration has been confirmed.</p>
                <p>Thank you for registering!</p>
            `
        });

        return res.status(201).json({
            success: true,
            message: "Ticket booked successfully.",
            ticket: createdTicket
        });

    } 
    catch (error) {
        console.error("Create ticket error:", error);

        const errors = {
            EVENT_NOT_FOUND: [404, "Event not found."],
            REGISTRATION_NOT_STARTED: [400, "Registration has not started."],
            REGISTRATION_ENDED: [400, "Registration has ended."],
            INVALID_TICKET_CATEGORY: [400, "Invalid ticket category."],
            INSUFFICIENT_TICKETS: [409, "Not enough tickets available."],
            FORM_NOT_FOUND: [404, "Registration form not found."],
            INVALID_FORM_FIELDS: [400, "Invalid registration fields."]
        };

        if (error.message.startsWith("REQUIRED_FIELD:")) {
            return res.status(400).json({
                success: false,
                message: `${error.message.split(":")[1]} is required.`
            });
        }

        if (error.message.startsWith("INVALID_FIELD_TYPE:")) {
            return res.status(400).json({
                success: false,
                message: `Invalid value for ${error.message.split(":")[1]}.`
            });
        }

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });

    } finally {
        await session.endSession();
    }
};

module.exports = { createTicket };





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

const getFormByEvent = async (req, res) => {
    try {
        const { eventId } = req.params;

        const [form, event] = await Promise.all([
            FormSchema.findOne({ event: eventId }),
            Event.findById(eventId).select(
                "name description banner registrationStart registrationEnd ticketCategories startDate endDate venue"
            )
        ]);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (!form) {
            return res.status(404).json({
                success: false,
                message: "Registration form not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Registration form fetched successfully",
            form,
            event
        });

    } catch (error) {
        console.error("Get registration form error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};


module.exports={createEvent ,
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