import express, { Request, Response } from 'express';
import cors from 'cors';
import { initDB } from './db/database';

const app = express();
initDB();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());

// Parses incoming JSON request bodies
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start listening for HTTP requests
app.listen(PORT, () => {
    console.log(`[TaskFlow Sever]:  Running cleanly at http://localhost:${PORT}`);
});

export default app;