import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
        },

        tags: {
            type: [String],
            default: [],
        },

        creator: {
            type: String,
            required: true,
            index: true,
        },

        normalizedTopic: {
            type: String,
            required: true,
            index: true,
        },

        modules: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: "Module",
            default: [],
        },

        status: {
            type: String,
            enum: ["generating", "ready", "failed"],
            default: "generating",
        },

        aiVersion: {
            type: Number,
            default: 1,
        },

        isPublic: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true}
);

//indexing based on date of creation i.e. latest first
courseSchema.index({ createdAt: -1 });

//based on status of course
courseSchema.index({ status: 1 });

//indexing in order to prevent exact duplication
courseSchema.index(
  { creator: 1, normalizedTopic: 1 },
  { unique: true }
);

export default mongoose.model("Course", courseSchema);