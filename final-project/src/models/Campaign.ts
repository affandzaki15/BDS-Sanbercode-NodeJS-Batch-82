import { Schema, model } from "mongoose";

const campaignSchema = new Schema({
    title: {
        type: String,
        required: true,
        minlength: 3,
        trim: true
    },
    description: {
        type: String,
        required: true,
        minlength: 6
    },
    goal: {
        type: Number,
        required: true,
        min: 1
    },
    collected: {
        type: Number,
        default: 0,
        min: 0
    },
    image: {
        type: String
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["active", "completed", "cancelled"],
        default: "active"
    },
    creator: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

export default model("Campaign", campaignSchema);