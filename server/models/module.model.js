import mongoose from "mongoose";

const moduleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
        },

        order: {
            type: Number,
            required: true,
        },

        lessons: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: "Lesson",
            default: [],
        },
    },
    { timestamps: true }
);

//indexing
moduleSchema.index({ course: 1 });
moduleSchema.index({ course: 1, order: 1 });

export default mongoose.model("Module", moduleSchema);