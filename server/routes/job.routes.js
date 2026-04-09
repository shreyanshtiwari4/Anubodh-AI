import express from "express";
import { getJobStatus } from "../controllers/job.controller.js";
import mongoose from "mongoose";
import { createJob } from "../services/job.service.js";

const router = express.Router();

router.get("/debug/create-test-job", async (req,res) => {
    const job = await createJob({
        userId: "test-user",
        type: "course",
        referenceId: new mongoose.Types.ObjectId(),
    });

    res.json(job);
});

router.get("/:jobId", getJobStatus);

export default router;