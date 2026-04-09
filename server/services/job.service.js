import Job from "../models/job.model.js";

// Creating the Job
export const createJob = async ({ userId, type, referenceId }) => {
    const job = await Job.create({
        userId,
        type,
        referenceId,
        status: "pending", 
    });

    triggerJob(job._id);

    return job;
};

// Trigger Job
const triggerJob = (jobId) => {
    process.nextTick(() => processJob(jobId));
};

// Process Job 
export const processJob = async (jobId) => {
    let job;

    try {
        job = await Job.findOneAndUpdate(
            { _id: jobId, status: "pending" },
            { status: "processing" },
            { returnDocument: "after" }
        );

        if(!job) return;

        if(job.type == "course") {
            await processCourseJob(job);
        } else if(job.type == "lesson") {
            await processLessonJob(job);
        }

        job.status = "completed";
        await job.save();

    } catch (err) {
        console.log("Job failed:", err);

        if(job) {
            job.status = "failed";
            job.errorMessage = err.message;
            await job.save();
        }
    }
}

// respective process (Delegation)
const processCourseJob = async (job) => {
    console.log("Processing course job:", job._id);
}

const processLessonJob = async (job) => {
    console.log("Processing lesson job:",job._id);
}