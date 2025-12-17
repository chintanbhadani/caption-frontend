import axios from 'axios';

export const getTopGallary = async (req, res) => {
    try {
        const { language = 'en', userId = 'c0fa6f4bed46b90129063a4e1d5b040d' } = req.query;
        
        // Include all query parameters in the URL as shown in your working curl
        const url = `https://tools.dreamfaceapp.com/df-operation/v1/seo/get_top_list?language=${language}&userId=${userId}&types%5B0%5D=video-template&types%5B1%5D=image-template`;
        
        // Use the exact same token from your curl
        const token = 'eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjE3NjUyMDQzNjEsInBheWxvYWQiOnsiaWQiOiI2OTM2NzEwOTBhMTA3NjAwMDczMDNmMTYiLCJ0aGlyZFBsYXRmb3JtIjoiR09PR0xFIiwidGhpcmRJZCI6IjExMDM5MDI4MDAwMjY5OTk2NDQ5MyIsInBhc3N3b3JkIjpudWxsLCJ0aGlyZEV4dCI6eyJlbWFpbCI6ImNoaW50YW5iaGFkYW5pLnZldHJvbkBnbWFpbC5jb20iLCJuYW1lIjoiQ2hpbnRhbiBCaGFkYW5pIiwiZ2VuZGVyIjpudWxsLCJiaXJ0aGRheSI6bnVsbCwibmlja05hbWUiOm51bGwsImdpdmVuTmFtZSI6IkNoaW50YW4iLCJmYW1pbHlOYW1lIjoiQmhhZGFuaSIsInByb2ZpbGVQaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUNnOG9jSktRcXlXeWhtV1ZxU2pXbjY5YlpKSFQtWkUyZ1RjbEN6dVhLZk1peUZvVUkzNzRnPXM5Ni1jIn0sImNyZWF0ZVRpbWUiOjE3NjUxNzU1NjExNTYsInVwZGF0ZVRpbWVGb3JtYXQiOiIyMDI1LTEyLTA4IDE0OjMyOjQxLjE1NiIsImRlbGV0ZSI6bnVsbCwiY3JlYXRlVGltZUZvcm1hdCI6IjIwMjUtMTItMDggMTQ6MzI6NDEuMTU2IiwidXBkYXRlVGltZSI6MTc2NTE3NTU2MTE1NiwicGxhdGZvcm1UeXBlIjoyLCJyZWdpc3RlclNvdXJjZSI6bnVsbCwid29ya1ByaXZhdGVNb2RlIjowLCJ0ZWFtSWQiOm51bGwsInRlYW1Sb2xlIjpudWxsfX0.d_3ygIz1vJ-zu2cW1-sA45yd6pSa9-yD-qMAIRww9D8';
        
        console.log("Making request to URL:", url);
        
        // Make request to DreamFace API - using exact same config as curl
        const response = await axios.get(url, {
            headers: {
                'accept': '*/*',
                'accept-language': 'en-US,en;q=0.9',
                'cache-control': 'no-cache',
                'client-id': 'ae4a358d4f449772f98d170307794812',
                'dream-face-web': 'dream-face-web',
                'pragma': 'no-cache',
                'priority': 'u=1, i',
                'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"',
                'sec-fetch-dest': 'empty',
                'sec-fetch-mode': 'cors',
                'sec-fetch-site': 'same-origin',
                'token': token, // THIS WAS MISSING!
                'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
                'referer': 'https://tools.dreamfaceapp.com/home'
            }
        });

        console.log("Response status:", response.status);
        console.log("Response data:", JSON.stringify(response.data, null, 2));
        console.log("Data length:", response.data?.data?.length || 0);

        // Set CORS headers
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, token');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        
        // Return the data from DreamFace API
        return res.status(200).json({
            success: true,
            data: response.data
        });
        
    } catch (error) {
        console.error(`Error in getTopGallary: ${error.message}`);
        
        // Log full error details
        if (error.response) {
            console.error('Error response status:', error.response.status);
            console.error('Error response headers:', error.response.headers);
            console.error('Error response data:', error.response.data);
        } else if (error.request) {
            console.error('Error request:', error.request);
        }
        
        // Set CORS headers even on error
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, token');
        
        // Return error response
        if (error.response) {
            return res.status(error.response.status).json({
                success: false,
                message: error.response.data?.message || 'API Error',
                status: error.response.status,
                data: error.response.data
            });
        } else if (error.request) {
            return res.status(504).json({
                success: false,
                message: 'No response from DreamFace API'
            });
        } else {
            return res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
}

// Handle OPTIONS request for CORS preflight
export const handleOptions = (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, token');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.status(200).end();
};