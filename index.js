import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { getTopGallary } from './src/controlller/greamface.js';
import { generateCaption } from './src/controlller/gemini.js';
import { generateOpenRouterCaption, getGenerationStats } from './src/controlller/openai.js';
import { uploadImage } from './src/firebase/documentUpload.js';
import allRoutes from './src/routes/index.js';
dotenv.config();

const app = express();

const server = http.createServer(app);

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.get('/getTopGallary', getTopGallary);
app.get('/generateCaption', generateCaption);
app.post('/generateCaptionOpenRouter', uploadImage, generateOpenRouterCaption);
app.get('/getGenerationStats', getGenerationStats);

app.use('/api', allRoutes);

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
    console.log(`Server is running on\nhttp://localhost:${PORT}`);
});
