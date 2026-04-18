import Job from "../models/job.model.js";
import Course from "../models/course.model.js"
import Module from "../models/module.model.js"
import Lesson from "../models/lesson.model.js"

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
    const courseId = job.referenceId;

    console.log("Processing course:",courseId);

    const course = await Course.findById(courseId);
    if(!course) throw new Error("Course not found");

    //dummy AI response
    const dummyCourseStructure = {
        title: course.title,
        modules: [
            {
                title: "Introduction",
                lessons: [
                    { title: "What is OS" },
                    { title: "History of OS" },
                ],
            },
            {
                title: "Process",
                lessons: [
                    { title: "Process Concept" },
                    { title: "Scheduling" },
                ],
            },
        ],
    };

    //validating the response
    if(!dummyCourseStructure.modules?.length){
        throw new Error("Invalid course structure");
    }

    const createdModuleIds = [];

    for(let i = 0; i < dummyCourseStructure.modules.length; i++){
        const moduleData = dummyCourseStructure.modules[i];
        
        const module = await Module.create({
            title: moduleData.title,
            course: course._id,
            order: i,
        });

        //using insertMany (this is a optimisation as we are not making N (lesson) calls separately for each lesson)
        const lessons = await Lesson.insertMany(
            moduleData.lessons.map((lesson, j) => ({
                title: lesson.title,
                module: module._id,
                order: j,
                status: "not_generated",
            }))
        );

        const lessonIds = lessons.map((l) => l._id);

        module.lessons = lessonIds;

        await module.save();

        createdModuleIds.push(module._id);
    }

    course.modules = createdModuleIds;
    course.status = "ready";

    await course.save();
};

const processLessonJob = async (job) => {
    const lesson = await Lesson.findById(job.referenceId);

    if(!lesson) throw new Error("Lesson not found");

    //stale jobs will be discarded
    if(lesson.status !== "generating") return;
    
    try{
        const dummyContent = [
            {
                type: "heading",
                text: `Introduction to ${lesson.title}`,
            },
            {
                type: "paragraph",
                text: `Detailed explanation of ${lesson.title}`,
            },
            {
                type: "mcq",
                question: `What is ${lesson.title}?`,
                options: ["Option A", "Option B", "Option C"],
                answer: 0,
                explanation: "Option A is correct because ..."
            },
        ];

        lesson.content = dummyContent;
        lesson.status = "ready";
        lesson.currentJobId = null;

        await lesson.save();
    } catch(err){
        //in case of failure
        lesson.status = "failed";
        lesson.currentJobId = null;
        await lesson.save();

        throw err;
    }
};