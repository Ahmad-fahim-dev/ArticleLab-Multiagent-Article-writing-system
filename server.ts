import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import Groq from 'groq-sdk';
import { createServer as createViteServer } from 'vite';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

function getGroqAI() {
  const groqKey = process.env.GROQ_API_KEY || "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";
  return new Groq({ apiKey: groqKey });
}

// Helper function to split text
function splitText(text: string, maxTokens: number = 1000): string[] {
  const words = text.split(/\s+/);
  const chunks = [];
  let currentChunk = [];
  for (const word of words) {
    if (currentChunk.length >= maxTokens) {
      chunks.push(currentChunk.join(' '));
      currentChunk = [];
    }
    currentChunk.push(word);
  }
  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join(' '));
  }
  return chunks;
}

// Function to calculate cosine similarity
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += Math.pow(vecA[i], 2);
    normB += Math.pow(vecB[i], 2);
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

app.post('/api/upload', upload.array('files'), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    let allText = '';
    for (const file of files) {
      const data = await pdfParse(file.buffer);
      allText += data.text + '\n\n';
    }

    const chunks = splitText(allText);
    res.json({ message: 'Files processed successfully', chunkCount: chunks.length, chunks });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Failed to process files' });
  }
});

app.post('/api/groq-master', async (req, res) => {
  const { topic, complexity } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  try {
    const groqClient = getGroqAI();
    const masterPrompt = `You are the Master Orchestration Agent (Model: Groq). Your role is to define a high-level strategy, core angles, and structural guidelines for an article about the topic: "${topic}". 
    The target complexity level is: "${complexity || 'Intermediate'}".
    Write a brief strategic plan outlining the tone and key areas of focus suitable for this complexity level.`;
    const groqCompletion = await groqClient.chat.completions.create({
      messages: [{ role: 'user', content: masterPrompt }],
      model: 'llama-3.3-70b-versatile',
    });
    const masterStrategy = groqCompletion.choices[0]?.message?.content || '';
    
    res.json({ strategy: masterStrategy });
  } catch (error: any) {
    console.error('Groq Error:', error);
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // In Express v5, we must use *all instead of *
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
