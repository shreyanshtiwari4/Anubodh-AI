import mongoose, { mongo } from "mongoose";

const lessonSchema = new mongoose.Schema(
    {
        title: {
            type: String, 
            required: true,
            trim: true,
        },

        module: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Module",
            required: true,
        },

        order: {
            type: Number,
            required: true,
        },

        content: {
            type: [mongoose.Schema.Types.mixed],
            default: [],
        },

        objectives: {
            type: [String],
            default: [],
        },

        status: {
            type: String,
            enum: ["non_generated", "generating", "ready", "failed"],
            default: "not_generated",
        },

        courseJobId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
        },
        
        isEnriched: {
            type: Boolean,
            default: false,
        },

        aiVersion: {
            type: Number,
            default: 1,
        },
    },
    { timestamps: true }
);

//index
lessonSchema.index({ module: 1 });
lessonSchema.index({ status: 1 });
lessonSchema.index({ module: 1, order: 1 });

//based on jobId
lessonSchema.index({ currentJobId: 1 });

export default mongoose.model("Lesson", lessonSchema);