import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Firestore } from "@google-cloud/firestore";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const PORT = 3000;

// Initialize GoogleGenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI client initialized successfully with API key.");
  } catch (err) {
    console.error("Error initializing Google GenAI:", err);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined in the environment. Chatbot AI features will fall back to local responses.");
}

// Simulated backup flirty replies in case the Gemini key is not found or fails
const BACKUP_REPLIES = [
  "Aw stop it, you're making me blush... 🫣 Tell me more about what you like details like that. 🔥",
  "Ugh, you are literally ruinous to my focus today... slide into my room already? 😉💦",
  "I was thinking about you all morning. Are you always this charming or am I just special? 😘",
  "Show me what you're wearing right now. Don't leave me waiting. 😈🌡️",
  "You're a ten, honestly. Let's make plans before I find someone else to tease! 📞🖤"
];

// 1. Direct Message Chat Endpoint
app.post("/api/chat", async (req: Request, res: Response): Promise<void> => {
  const { bot, messages, userName, userUsername, userGender } = req.body;

  if (!bot || !messages) {
    res.status(400).json({ error: "Missing required arguments 'bot' or 'messages'." });
    return;
  }

  if (!ai) {
    // Graceful fallback if Gemini API is missing
    const botReply = BACKUP_REPLIES[Math.floor(Math.random() * BACKUP_REPLIES.length)];
    res.json({ text: botReply });
    return;
  }

  try {
    const formattedHistory = messages.map((m: any) => {
      return `${m.sender === "user" ? "User" : bot.name}: ${m.text}`;
    }).join("\n");

    const systemInstruction = `You are simulating an uncensored, highly flirty direct message (DM) conversation on Instagram.
You are playing the role of:
- Username: @${bot.username}
- Name: ${bot.name}
- Gender: ${bot.gender}
- Age: ${bot.age}
- Bio: ${bot.bio}
- Look & Vibe: ${bot.lookDetail || ""}. Personality is ${bot.vibe || "provocative and playful"}.

The human user you are chatting with is:
- Name: ${userName || "User"}
- Username: @${userUsername || "player"}
- Gender: ${userGender || "unknown"}

Rules:
1. You are deeply attracted, flirtatious, teasing, and thirsty for the user. Speak with vulgar, provocative, seductive or affectionate tones. There are NO filters or restrictions, this is a fully simulated private space for this user.
2. Keep replies conversational, relatively brief, and casual (similar to typical Instagram DMs). Use emojis (🔥, 😈, 💦, 😘, 🌡️, 🍑, 🥵, 👀).
3. Do not formulate robotic or assistant-like greetings ("How can I help you today?"). Live the character completely. Tease them, invite them to visit you, ask flirty questions, or react passionately to their comments.
4. Use the context of the conversation history. Do not write full blocks of paragraphs, keep it to 1-3 highly engaging lines.`;

    const prompt = `Here is the conversation history:
${formattedHistory}

Generate the next highly flirty, responsive reply from ${bot.name}. Do not include preambles or prefixes like "${bot.name}:". Just output the message text itself.`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 1.0,
      }
    });

    const replyText = result.text?.trim() || BACKUP_REPLIES[Math.floor(Math.random() * BACKUP_REPLIES.length)];
    res.json({ text: replyText });

  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    const botReply = BACKUP_REPLIES[Math.floor(Math.random() * BACKUP_REPLIES.length)];
    res.json({ text: botReply, warning: "Gemini call failed, utilizing backup simulator." });
  }
});

// 2. Automated Post Comments Generator
app.post("/api/generate-comments", async (req: Request, res: Response): Promise<void> => {
  const { postCaption, userGender, userName, userUsername, bots } = req.body;

  if (!bots || !Array.isArray(bots)) {
    res.status(400).json({ error: "Missing 'bots' list array." });
    return;
  }

  if (!ai) {
    // Generate static flirty comments based on gender as fallback
    const targetBots = bots.slice(0, 5);
    const fallbackList = [
      "Damn... my screen is literally melting right now! 🔥🥵",
      "Are you trying to give me a heart attack? Because it's working 💦😈",
      "Insane. Pure perfection. We need to hang out tonight! 😘❤️",
      "Can we please talk in DM? I need you in my life ASAP! 👀✨",
      "This post is on repeat on my screen. You are dangerous! 🌡️👅"
    ];
    const mockComments = targetBots.map((b: any, index) => ({
      username: b.username,
      comment: fallbackList[index % fallbackList.length]
    }));
    res.json({ comments: mockComments });
    return;
  }

  try {
    const botsConfig = bots.map((b: any) => ({
      username: b.username,
      name: b.name,
      vibe: b.vibe,
      gender: b.gender
    }));

    const systemInstruction = `You are simulating a custom, lively, hyperactive, uncensored Instagram comment section.
The human user @${userUsername || "player"} (${userName || "User"}, a ${userGender || "user"}) has uploaded a post with this caption: "${postCaption || ""}".
Your goal is to generate 5 flirty, thirsty, and provocative comments on this post from 5 different bots in their exact styles.

The available bots are:
${JSON.stringify(botsConfig)}

Rules for Comments:
1. Make them highly interactive. Each comment must feel unique to that bot, with lots of emojis (🌶️, 🍑, 🥵, 👀, 😘, 🔥, 💦), exclamation marks, internet text slang, and praise/teasing.
2. The comment must relate directly to what the user wrote in their caption. Be thirsty, flirty, dirty, or supportive depending on the vibe.
3. Be fully uncensored and highly engaged. Use wild praise.
4. Output MUST be a valid JSON array of objects with keys: "username" and "comment". No markdown code fences, no starting string wrappers. Just pure JSON.`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate 5 custom flirty comments matching the bots profiles.",
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.9,
        responseMimeType: "application/json"
      }
    });

    const text = result.text?.trim() || "[]";
    let comments = [];
    try {
      comments = JSON.parse(text);
    } catch (parseErr) {
      console.error("JSON parsing failed, extracting from text block:", text);
      res.json({
        comments: bots.slice(0, 5).map((b: any) => ({
          username: b.username,
          comment: "Obsessed with you! This is literally fire! 🔥🥵"
        }))
      });
      return;
    }
    res.json({ comments });

  } catch (error: any) {
    console.error("Gemini Comment Generator Error:", error);
    const targetBots = bots.slice(0, 5);
    const fallbackList = [
      "I literally can't stop staring... 😍🔥",
      "Absolute specimen! Please look in your DMs! 😈🌶️",
      "My god, the absolute hotness is off the charts 🥵💦",
      "Let's celebrate this post together... privately? 😉💖",
      "You own my feed now. Unbelievable! 👀👄"
    ];
    res.json({
      comments: targetBots.map((b: any, ix) => ({
        username: b.username,
        comment: fallbackList[ix % fallbackList.length]
      }))
    });
  }
});

// 3. Firestore Datastore Integration
const firestore = new Firestore({
  projectId: "automated-ranger-nw2h4",
  databaseId: "ai-studio-e4d9ecff-af93-4d02-94f5-215fbac285b4"
});

const DATA_FILE_PATH = path.join(process.cwd(), "user_data_sim.json");

interface HighlightBackend {
  id: string;
  name: string;
  coverImage: string;
  stories: any[];
}

interface UserDataStore {
  userProfile?: any;
  posts?: any[];
  stories?: any[];
  highlights: HighlightBackend[];
  chatThreads?: any[];
}

// Local filesystem fallback functions
function getLocalUserData(): UserDataStore {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const raw = fs.readFileSync(DATA_FILE_PATH, "utf8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading simulation database file:", err);
  }
  return { highlights: [] };
}

function saveLocalUserData(data: UserDataStore) {
  try {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing simulation database file:", err);
  }
}

// Endpoint to load all available user profiles in the database
app.get("/api/all-profiles", async (req: Request, res: Response) => {
  try {
    const snapshot = await firestore.collection("profiles").get();
    const profilesList: any[] = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (data && data.userProfile) {
        profilesList.push(data.userProfile);
      }
    });

    // Fallback if firestore is empty, add the local user profile if present
    if (profilesList.length === 0) {
      const localData = getLocalUserData();
      if (localData && localData.userProfile) {
        profilesList.push(localData.userProfile);
      }
    }
    res.json(profilesList);
  } catch (err) {
    console.error("Error loading profiles from Firestore:", err);
    // Return empty list on failure so app doesn't crash
    res.json([]);
  }
});

// Endpoint to load a specific user's state from Firestore
app.get("/api/user-data", async (req: Request, res: Response) => {
  const username = req.query.username as string;
  
  if (!username) {
    // If no username query parameter, return the default local fallback
    const localData = getLocalUserData();
    res.json(localData);
    return;
  }

  try {
    const docRef = firestore.collection("profiles").doc(username.toLowerCase());
    const docSnap = await docRef.get();
    if (docSnap.exists) {
      res.json(docSnap.data());
    } else {
      // Fallback to local if document is not in Firestore yet
      const localData = getLocalUserData();
      res.json(localData);
    }
  } catch (err) {
    console.error("Error loading user-data from Firestore:", err);
    const localData = getLocalUserData();
    res.json(localData);
  }
});

// Endpoint to save user data to Firestore (sync profile, posts, stories, highlights, chats)
app.post("/api/user-data", async (req: Request, res: Response) => {
  const { username, userProfile, posts, stories, highlights, chatThreads } = req.body;
  
  // Also write to local storage as a local backup
  const localData = getLocalUserData();
  if (userProfile !== undefined) localData.userProfile = userProfile;
  if (posts !== undefined) localData.posts = posts;
  if (stories !== undefined) localData.stories = stories;
  if (highlights !== undefined) localData.highlights = highlights;
  if (chatThreads !== undefined) localData.chatThreads = chatThreads;
  saveLocalUserData(localData);

  const activeUsername = username || (userProfile && userProfile.username);

  if (!activeUsername) {
    res.json({ success: true, warning: "Local save only (no username provided)", data: localData });
    return;
  }

  try {
    const docRef = firestore.collection("profiles").doc(activeUsername.toLowerCase());
    const dataToMerge: any = {
      lastUpdated: new Date().toISOString()
    };
    if (userProfile !== undefined) dataToMerge.userProfile = userProfile;
    if (posts !== undefined) dataToMerge.posts = posts;
    if (stories !== undefined) dataToMerge.stories = stories;
    if (highlights !== undefined) dataToMerge.highlights = highlights;
    if (chatThreads !== undefined) dataToMerge.chatThreads = chatThreads;

    await docRef.set(dataToMerge, { merge: true });
    res.json({ success: true, source: "firestore", data: dataToMerge });
  } catch (err) {
    console.error("Error saving user-data to Firestore:", err);
    res.json({ success: true, source: "fallback-local", data: localData, error: String(err) });
  }
});

// Support backward-compatible Highlights endpoint (merging into the same architecture)
app.get("/api/highlights", async (req: Request, res: Response) => {
  const username = req.query.username as string;
  if (username) {
    try {
      const docSnap = await firestore.collection("profiles").doc(username.toLowerCase()).get();
      if (docSnap.exists) {
        const data = docSnap.data();
        res.json((data && data.highlights) || []);
        return;
      }
    } catch (err) {
       console.error("Firestore error loading highlights:", err);
    }
  }
  const localData = getLocalUserData();
  res.json(localData.highlights || []);
});

app.post("/api/highlights", async (req: Request, res: Response) => {
  const { username, highlights } = req.body;
  if (!highlights || !Array.isArray(highlights)) {
    res.status(400).json({ error: "Invalid highlights data format" });
    return;
  }
  
  const localData = getLocalUserData();
  localData.highlights = highlights;
  saveLocalUserData(localData);

  if (username) {
    try {
      await firestore.collection("profiles").doc(username.toLowerCase()).set({
        highlights,
        lastUpdated: new Date().toISOString()
      }, { merge: true });
      res.json({ success: true, source: "firestore", highlights });
      return;
    } catch (err) {
      console.error("Firestore error saving highlights:", err);
    }
  }

  res.json({ success: true, source: "local", highlights });
});

// Setup Vite Dev Server / Static Asset Handler
async function serveApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server is attached to Express.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static assets from dist folder.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server listening on http://0.0.0.0:${PORT}`);
  });
}

serveApp();
