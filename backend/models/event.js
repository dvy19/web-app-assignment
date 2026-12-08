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

module.exports = mongoose.model("Event", eventSchema);
