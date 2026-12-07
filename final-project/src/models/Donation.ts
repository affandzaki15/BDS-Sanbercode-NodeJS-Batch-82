import { Schema, model } from "mongoose";

const donationSchema = new Schema({
    invoice: {
        type: String,
        required: true,
        unique: true
    },
    campaign: {
        type: Schema.Types.ObjectId,
        ref: "Campaign",
        required: true
    },
    donor: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    message: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["pending", "success", "failed"],
        default: "pending"
    },
    snapToken: String,
    redirectUrl: String,
    transactionId: String,
    paymentMethod: String
}, {
    timestamps: true
});

export default model("Donation", donationSchema);