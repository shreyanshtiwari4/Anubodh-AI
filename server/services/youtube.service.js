import axios from "axios"

const YOUTUBE_BASE_URL = "https://www.googleapis.com/youtube/v3/search";

export const searchYouTubeVideos = async (query) => {
    try{
        const response = await axios.get(YOUTUBE_BASE_URL, {
            params: {
                key: process.env.YOUTUBE_API_KEY,
                q: query,
                part: "snippet",
                maxResults: 2,
                type: "video",
                videoEmbeddable: "true",
            },
        });

        const videos = response.data.items.map((item) => item.id.videoId);

        return videos;
    }catch(err){
        console.error("YouTube API Error:", err.response?.data || err.message);
        throw new Error("Failed to fetch YouTube videos");
    }
};