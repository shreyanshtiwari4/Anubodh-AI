import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
        },

        type: {
            type: String,
            enum: ["course", "lesson"],
            required: true,
        },

        status: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending",
        },

        referenceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "type",
        },

        errorMessage: {
            type: String,
        },
    },
    { timestamps: true }
);

//indexings
jobSchema.index({ userId: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ userId: 1, status: 1 });
jobSchema.index({ type: 1, referenceId: 1 });
jobSchema.index({ createdAt: -1 });

export default mongoose.model("Job", jobSchema);