import Job from "../models/job.model.js";
import Course from "../models/course.model.js"
import Module from "../models/module.model.js"
import Lesson from "../models/lesson.model.js"
import { validateCourse, validateLesson } from "../utils/aiValidator.js";
import {
  generateCourseAI,
  generateLessonAI
} from "./ai.service.js";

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

    //ai respoinse
    const aiResponse = await generateCourseAI(course.title);

    //validating the response
    const validation = validateCourse(aiResponse);

    if (!validation.valid) {
        throw new Error(`AI Course Validation Failed: ${validation.error}`);
    }

    const createdModuleIds = [];

    for(let i = 0; i < aiResponse.modules.length; i++){
        const moduleData = aiResponse.modules[i];
        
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

        course.description = aiResponse.description || "";
        course.tags = aiResponse.tags || [];

        await module.save();

        createdModuleIds.push(module._id);
    }

    course.modules = createdModuleIds;
    course.status = "ready";

    await course.save();
};

const processLessonJob = async (job) => {
  const lesson = await Lesson.findById(job.referenceId);
  if (!lesson) throw new Error("Lesson not found");
  if (lesson.status !== "generating") return;

  try {
    const module = await Module.findById(lesson.module);
    const course = await Course.findById(module.course);
    if (!module || !course) throw new Error("Invalid lesson hierarchy");

    // Single call instead of two
    const aiResponse = await generateLessonAI({
      courseTitle: course.title,
      moduleTitle: module.title,
      lessonTitle: lesson.title,
    });

    const validation = validateLesson({
      title: aiResponse.title,
      objectives: aiResponse.objectives,
      content: aiResponse.content,
    });

    if (!validation.valid) {
      throw new Error(`AI Lesson Validation Failed: ${validation.error}`);
    }

    lesson.content = aiResponse.content;
    lesson.objectives = aiResponse.objectives;
    lesson.status = "ready";
    lesson.currentJobId = null;

    await lesson.save();
  } catch (err) {
    lesson.status = "failed";
    lesson.currentJobId = null;
    await lesson.save();
    throw err;
  }
};