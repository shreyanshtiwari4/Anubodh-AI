import Job from "../models/job.model.js";

export const getJobStatus = async (req, res) => {
  const job = await Job.findById(req.params.jobId);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  res.json({
    status: job.status,
  });
};