const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Workshop",
                "Conference",
                "Seminar",
                "Cultural",
                "Sports",
                "Networking",
                "Other"
            ]
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        slug: {
            type: String,
            unique: true,
        },

       seatsAvailable: {
            type: Number,
            //required: true,
            min: 1
        },

        seatsLeft: {
            type: Number,
            min: 0
        },

        registrationStart: {
            type: Date,
            required: true
        },

        registrationEnd: {
            type: Date,
            required: true
        },

        ticketCategories: [
            {
                name: {
                    type: String,
                    required: true,
                    trim: true
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                },

                quantityLeft: {
                    type: Number,
                    min: 0
                }
            }
        ],

        endTime: {
            type: String,
            required: true
        },

        eventType: {
            type: String,
            enum: ["Online", "Offline"],
            required: true
        },

        venue: {
            type: String,
            default: null
        },

        location: {
            type: String,
            default: null
        },

        meetingLink: {
            type: String,
            default: null
        },

        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        organizerName: {
            type: String,
            required: true
        },

        contactEmail: {
            type: String,
            required: true
        },

        contactPhone: {
            type: String,
            required: true
        },

        banner: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["Upcoming", "Ongoing", "Completed", "Cancelled"],
            default: "Upcoming"
        }
    },
    { timestamps: true }
);

const landingPageSchema = new mongoose.Schema({

    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true,
        unique: true
    },

    template: {
        type: String,
        default: "template1"
    },

    config: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    isPublished: {
        type: Boolean,
        default: false
    }

},
 { timestamps: true }
);


const formSchema = new mongoose.Schema({

    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    fields: {
        type: [mongoose.Schema.Types.Mixed],
        required: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true });




const ticketSchema = new mongoose.Schema(
    {
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },

       
        ticketCategory: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        registrationDetails: {
            type: Map,
            of: mongoose.Schema.Types.Mixed,
            default: {}
        },

        bookingStatus: {
            type: String,
            enum: ["confirmed", "cancelled", "pending"],
            default: "confirmed"
        }
    },
    {
        timestamps: true
    }
);



const eventStatsSchema = new mongoose.Schema(
    {
         organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organizer",
            required: true,
            unique: true
        },
        
        totalEvents: {
            type: Number,
            default: 0
        },
        upcomingEvents: {
            type: Number,
            default: 0
        },
        pastEvents: {
            type: Number,
            default: 0
        },
        liveEvents: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const EventStats=mongoose.model("EventStats" , eventStatsSchema)


const Ticket=mongoose.model("Ticket" , ticketSchema)

const FormSchema=mongoose.model("FormSchema" , formSchema)

const LandingPage=mongoose.model("LandingPage" , landingPageSchema)
const Event= mongoose.model("Event", eventSchema);

module.exports={Event , LandingPage , FormSchema , Ticket  , EventStats}
