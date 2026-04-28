import axios from "axios"

const YOUTUBE_BASE_URL = "https://www.googleapis.com/youtube/v3/search";

//adding in-memory cache to reduce API usage
const cache = new Map();

//cache TTL(taking 10 minutes)
const CACHE_TTL = 10*60*1000;

export const searchYouTubeVideos = async (query) => {
    const normalizedQuery = query.toLowerCase().trim();

    //checking cache if the request already exist
    const cached = cache.get(normalizedQuery);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log("YouTube cache hit:", normalizedQuery);
        return cached.data;
    }
  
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

        const videos = response.data.items.map(
            (item) => item.id.videoId
        );

        //caching the youtube video response
        cache.set(normalizedQuery,{
            data: videos,
            timestamp: Date.now(),
        });

        return videos;

    }catch(err){
        console.error(
            "YouTube API Error:", 
            err.response?.data || err.message
        );
        
        throw new Error("Failed to fetch YouTube videos");
    }
};