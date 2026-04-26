import Course from "../models/course.model.js";
import { createJob } from "../services/job.service.js";

export const generateCourse = async (req, res, next) => {
    try{
        const { topic } = req.body;
        const userId = req.user?.sub || "test-user";

        //check if invalid input
        if(!topic || typeof topic !== "string" || !topic.trim()){
            return res.status(400).json({ message: "Valid topic is required" });
        }

        const cleanTitle = topic.trim();
        const normalizedTopic = cleanTitle.toLowerCase();

        //early controller check for already existing course
        const existingCourse = await Course.findOne({
            creator: userId,
            normalizedTopic,
        });

        if(existingCourse){
            return res.json({
                courseId: existingCourse._id,
                status: existingCourse.status,
            });
        }

        //will create the course now using topic
        let course;

        //this block handles duplication of course+creation at DB level, normalizedTopic+creator already marked as unique key
        try{
            course = await Course.create({
                title: cleanTitle,
                creator: userId,
                normalizedTopic,
                status: "generating",
            });
        }catch(err){
            //if the course already exists, it will through duplicate key error bcs i have set creator+normalizedTopic 
            // combo as unique
            if(err.code === 11000){
                const existingCourse = await Course.findOne({
                    creator: userId,
                    normalizedTopic,
                });

                return res.json({
                    courseId: existingCourse._id,
                    status: existingCourse.status,
                });
            }
            throw err;
        }

        //creation of job
        const job = await createJob({
            userId,
            type: "course",
            referenceId: course._id,
        });

        return res.json({
            jobId: job._id,
            courseId: course._id,
            status: course.status,
        });

    } catch(err){
        next(err);
    } 
};