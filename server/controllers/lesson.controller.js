import mongoose from "mongoose";
import Lesson from "../models/lesson.model.js"
import { createJob } from "../services/job.service.js";

export const generateLesson = async (req, res, next) => {
    try{
        const { lessonId } = req.body;
        const userId = req.user?.sub || "test-user";

        //check for valid lessonId
        if(!lessonId || !mongoose.Types.ObjectId.isValid(lessonId)){
            return res.status(400).json({ message: "Valid lessonId required" });
        }

        //atomic Lock, this will help avoid race condition
        const lesson = await Lesson.findOneAndUpdate(
            { 
                _id: lessonId, status: 
                { $in: ["not_generated","failed"] }
            },
            { status: "generating" },
            { returnDocument: "after" }
        );

        //if the lesson is does not get updated then already in progress or done
        if(!lesson){
            const existingLesson = await Lesson.findById(lessonId);

            if(!existingLesson){
                return res.status(404).json({ message: "Lesson not found" });
            }

            if(existingLesson.status === "ready"){
                return res.json({
                    lessonId: existingLesson._id,
                    status: existingLesson.status,
                });
            }

            if(existingLesson.status === "failed") {
                //retry us allowed
                return res.json({
                    lessonId: existingLesson._id,
                    status: "failed",
                    message: "Previous generation failed. Retry allowed."
                });
            }

            return res.json({
                lessonId: existingLesson._id,
                jobId: existingLesson.currentJobId,
                status: existingLesson.status,
            });
        }

        //creating job
        const job = await createJob({
            userId,
            type: "lesson",
            referenceId: lesson._id,
        });

        //linking the job with lesson
        await Lesson.findByIdAndUpdate(lesson._id, {
            currentJobId: job._id,
        });

        return res.json({
            lessonId: lesson._id,
            jobId: job._id,
            status: "generating",
        });
    } catch(err){
        next(err);
    }
};

export const getLesson = async (req, res, next) => {
    try{
        if (!mongoose.Types.ObjectId.isValid(req.params.lessonId)) {
            return res.status(400).json({ message: "Invalid lessonId" });
        }

        const lesson = await Lesson.findById(req.params.lessonId);

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        return res.json(lesson);
    }catch(err){
        next(err);
    }
};