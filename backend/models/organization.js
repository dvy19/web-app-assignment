const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        phone: {
            type: String,
            required: true
        },

        password: {
            type: String,
            required: true
        },

        logo: {
            type: String,
            default: null
        },

        description: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

const Organization=mongoose.model("Organization", organizationSchema);

module.exports={Organization}