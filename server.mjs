import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/*
Przechowywanie historii rozmów.
Do badań zwykle wystarcza pamięć RAM.
Jeśli chcesz zapisywać rozmowy do analizy,
podłącz MongoDB lub PostgreSQL.
*/
const sessions = new Map();

app.post("/chat", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        error: "sessionId i message są wymagane"
      });
    }

    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, []);
    }

    const history = sessions.get(sessionId);

    history.push({
      role: "user",
      content: message
    });

    const response = await openai.responses.create({
      model: "gpt-4o-mini",
      input: history
    });

    const answer = response.output_text;

    history.push({
      role: "assistant",
      content: answer
    });

    sessions.set(sessionId, history);

    res.json({
      answer
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(
    `Server działa na porcie ${process.env.PORT || 3000}`
  );
});