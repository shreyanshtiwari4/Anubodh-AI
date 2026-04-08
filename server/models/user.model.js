import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        auth0Id: {
            type: String,
            required: true,
            unique: true,
        },

        email: String,
        name: String,
        picture: String,

        //future-scope (if decided to make communtiy or something similar)
        role: {
            type: String,
            default: "user",
        },
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);