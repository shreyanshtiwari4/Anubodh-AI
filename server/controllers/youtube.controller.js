import { searchYouTubeVideos } from "../services/youtube.service.js";

export const getYouTubeVideos = async (req, res, next) => {
    try{
        const { query } = req.query;

        if(!query || !query.trim()){
            return res.status(400).json({ message: "Query is required" });
        }

        const videos = await searchYouTubeVideos(query);

        return res.json({ videos });
    }catch(err){
        next(err);
    }
};