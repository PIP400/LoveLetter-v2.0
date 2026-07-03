import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { promises as fs } from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

// Set maximum request limit to handle base64 images and audios comfortably
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy-loaded Gemini AI client to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// JSON Database Setup
const DB_FILE = path.join(process.cwd(), "db.json");

async function initDb() {
  try {
    await fs.access(DB_FILE);
  } catch {
    const defaultData = {
      users: [
        {
          id: "sys-lucas",
          name: "Lucas",
          gender: "Male",
          zodiac: "Libra",
          mbti: "INFJ",
          interested: "Everyone",
          birthdate: "2000-10-10",
          bio: "Just a gentle soul admiring the quiet starry nights.",
          avatar: "🌸",
          createdAt: new Date().toISOString()
        },
        {
          id: "sys-clara",
          name: "Clara",
          gender: "Female",
          zodiac: "Pisces",
          mbti: "INFP",
          interested: "Everyone",
          birthdate: "1999-03-12",
          bio: "Scribbling love notes in coffee shops. Let's make flower gardens bloom together.",
          avatar: "☕",
          createdAt: new Date().toISOString()
        }
      ],
      letters: [
        {
          id: "sys-let-1",
          recipient: "The Unknown Dreamer",
          sender: "Clara",
          authorId: "sys-clara",
          authorName: "Clara",
          letterText: "I find myself sitting in the corner of our favorite library, hearing the rain tap softly against the glass. I thought of your laughter and how it resembles the gentle crinkle of old book pages. I hope you are keeping warm wherever you are, and that your tea is as sweet as the silence we sometimes share. Have a beautiful day.",
          theme: "parchment",
          seal: "heart",
          sealColor: "#5b21b6",
          font: "script",
          keepsake: "library",
          accent: "pressed-lavender",
          waterCount: 3,
          fertilizerCount: 2,
          images: [],
          audioUrl: "",
          likes: ["sys-lucas"],
          sharesCount: 1,
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
          comments: [
            {
              id: "com-1",
              authorId: "sys-lucas",
              authorName: "Lucas",
              text: "This is so beautiful and comforting... I can almost smell the library books and fresh rain.",
              createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
              likes: [],
              replies: []
            }
          ]
        },
        {
          id: "sys-let-2",
          recipient: "Clara",
          sender: "Lucas",
          authorId: "sys-lucas",
          authorName: "Lucas",
          letterText: "I really like how you view the world. It makes my noisy days feel a little more tranquil. I noticed a sprout in our flower bud nursery today—I watered it thinking of your sweet words. Here is to more quiet memories.",
          theme: "midnight-rose",
          seal: "stars",
          sealColor: "#1e3a8a",
          font: "serif",
          keepsake: "stars",
          accent: "gold-foil",
          waterCount: 5,
          fertilizerCount: 4,
          images: [],
          audioUrl: "",
          likes: [],
          sharesCount: 0,
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
          comments: []
        }
      ]
    };
    await fs.writeFile(DB_FILE, JSON.stringify(defaultData, null, 2));
  }
}

async function readDb() {
  await initDb();
  const data = await fs.readFile(DB_FILE, "utf-8");
  return JSON.parse(data);
}

async function writeDb(data: any) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
}

// --- DATABASE ENDPOINTS ---

// Register
app.post("/api/register", async (req, res) => {
  try {
    const { name, gender, zodiac, mbti, interested, birthdate } = req.body;
    if (!name || !birthdate) {
      return res.status(400).json({ error: "Name and birthdate are required." });
    }

    const db = await readDb();
    const cleanName = name.trim();
    
    // Check duplication
    const duplicate = db.users.find(
      (u: any) => u.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      return res.status(400).json({ error: "Writer name already registered. Please choose another sweet pen-name." });
    }

    const newUser = {
      id: "usr-" + Math.random().toString(36).substring(2, 11),
      name: cleanName,
      gender: gender || "Not Specified",
      zodiac: zodiac || "Unknown",
      mbti: mbti || "Unknown",
      interested: interested || "Everyone",
      birthdate: birthdate,
      bio: "A quiet romantic writer on a digital parchment stroll.",
      avatar: "🌸",
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    await writeDb(db);

    return res.status(201).json({ user: newUser });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { name, birthdate } = req.body;
    if (!name || !birthdate) {
      return res.status(400).json({ error: "Name and birthdate are required to login." });
    }

    const db = await readDb();
    const cleanName = name.trim().toLowerCase();
    
    const user = db.users.find(
      (u: any) => u.name.toLowerCase() === cleanName && u.birthdate === birthdate
    );

    if (!user) {
      return res.status(401).json({ error: "No matching writer profile found. Double check your name or birthdate!" });
    }

    return res.json({ user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get single user profile
app.get("/api/users/:id", async (req, res) => {
  try {
    const db = await readDb();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }

    // Get love letters posted by this user
    const userLetters = db.letters.filter((l: any) => l.authorId === user.id);
    
    // Compute total likes received
    let totalLikes = 0;
    let totalShares = 0;
    let totalComments = 0;
    userLetters.forEach((l: any) => {
      totalLikes += (l.likes || []).length;
      totalShares += l.sharesCount || 0;
      totalComments += (l.comments || []).length;
    });

    return res.json({
      user,
      letters: userLetters,
      stats: {
        totalLetters: userLetters.length,
        totalLikes,
        totalShares,
        totalComments
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update user profile
app.put("/api/users/:id", async (req, res) => {
  try {
    const { bio, avatar, name, gender, zodiac, mbti, interested, birthdate } = req.body;
    const db = await readDb();
    const userIndex = db.users.findIndex((u: any) => u.id === req.params.id);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found." });
    }

    const originalUser = db.users[userIndex];

    // Check name duplication if name is changing
    if (name && name.trim().toLowerCase() !== originalUser.name.toLowerCase()) {
      const duplicate = db.users.find(
        (u: any) => u.name.toLowerCase() === name.trim().toLowerCase()
      );
      if (duplicate) {
        return res.status(400).json({ error: "Writer name already taken." });
      }
    }

    const updatedUser = {
      ...originalUser,
      bio: typeof bio === "string" ? bio : originalUser.bio,
      avatar: avatar || originalUser.avatar,
      name: name ? name.trim() : originalUser.name,
      gender: gender || originalUser.gender,
      zodiac: zodiac || originalUser.zodiac,
      mbti: mbti || originalUser.mbti,
      interested: interested || originalUser.interested,
      birthdate: birthdate || originalUser.birthdate
    };

    db.users[userIndex] = updatedUser;

    // Propagate name change to letters and comments
    db.letters.forEach((l: any) => {
      if (l.authorId === updatedUser.id) {
        l.authorName = updatedUser.name;
      }
      (l.comments || []).forEach((c: any) => {
        if (c.authorId === updatedUser.id) {
          c.authorName = updatedUser.name;
        }
        (c.replies || []).forEach((r: any) => {
          if (r.authorId === updatedUser.id) {
            r.authorName = updatedUser.name;
          }
        });
      });
    });

    await writeDb(db);
    return res.json({ user: updatedUser });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// All Users Rankings
app.get("/api/dashboard/rankings", async (req, res) => {
  try {
    const db = await readDb();
    
    // Map users to their aggregated metrics
    const rankingList = db.users.map((u: any) => {
      const uLetters = db.letters.filter((l: any) => l.authorId === u.id);
      let likes = 0;
      let comments = 0;
      let shares = 0;

      uLetters.forEach((l: any) => {
        likes += (l.likes || []).length;
        comments += (l.comments || []).length;
        shares += l.sharesCount || 0;
      });

      return {
        id: u.id,
        name: u.name,
        avatar: u.avatar || "🌸",
        zodiac: u.zodiac,
        mbti: u.mbti,
        likes,
        comments,
        shares,
        letterCount: uLetters.length
      };
    });

    // Create sorted slices for dashboard
    const byLikes = [...rankingList].sort((a, b) => b.likes - a.likes || b.letterCount - a.letterCount);
    const byComments = [...rankingList].sort((a, b) => b.comments - a.comments || b.letterCount - a.letterCount);
    const byShares = [...rankingList].sort((a, b) => b.shares - a.shares || b.letterCount - a.letterCount);

    return res.json({ byLikes, byComments, byShares });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get Letters (Public Post Feed)
app.get("/api/letters", async (req, res) => {
  try {
    const db = await readDb();
    // Sort letters by creation time descending
    const sortedLetters = [...db.letters].sort(
      (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return res.json({ letters: sortedLetters });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Create Letter
app.post("/api/letters", async (req, res) => {
  try {
    const { 
      authorId, recipient, sender, letterText, theme, 
      seal, sealColor, font, keepsake, accent, waterCount, fertilizerCount, images, audioUrl 
    } = req.body;

    if (!authorId) {
      return res.status(401).json({ error: "You must be registered and logged in to publish a love letter!" });
    }

    const db = await readDb();
    const author = db.users.find((u: any) => u.id === authorId);
    if (!author) {
      return res.status(404).json({ error: "Logged in user account not found in database." });
    }

    const newLetter = {
      id: "let-" + Math.random().toString(36).substring(2, 11),
      recipient: recipient || "Someone Special",
      sender: sender || author.name,
      authorId: author.id,
      authorName: author.name,
      letterText: letterText || "A quiet appreciation left unsaid.",
      theme: theme || "parchment",
      seal: seal || "heart",
      sealColor: sealColor || "#9f1239",
      font: font || "script",
      keepsake: keepsake || "library",
      accent: accent || "none",
      waterCount: Number(waterCount) || 0,
      fertilizerCount: Number(fertilizerCount) || 0,
      images: Array.isArray(images) ? images : [],
      audioUrl: audioUrl || "",
      likes: [],
      sharesCount: 0,
      createdAt: new Date().toISOString(),
      comments: []
    };

    db.letters.push(newLetter);
    await writeDb(db);

    return res.status(201).json({ letter: newLetter });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Toggle Like Letter
app.post("/api/letters/:id/like", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(401).json({ error: "Login required to like letters." });
    }

    const db = await readDb();
    const letter = db.letters.find((l: any) => l.id === req.params.id);
    if (!letter) {
      return res.status(404).json({ error: "Letter not found." });
    }

    if (!letter.likes) letter.likes = [];
    
    const index = letter.likes.indexOf(userId);
    if (index === -1) {
      // Like it
      letter.likes.push(userId);
    } else {
      // Unlike it
      letter.likes.splice(index, 1);
    }

    await writeDb(db);
    return res.json({ likes: letter.likes });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Increment Share Rate
app.post("/api/letters/:id/share", async (req, res) => {
  try {
    const db = await readDb();
    const letter = db.letters.find((l: any) => l.id === req.params.id);
    if (!letter) {
      return res.status(404).json({ error: "Letter not found." });
    }

    letter.sharesCount = (letter.sharesCount || 0) + 1;
    await writeDb(db);
    return res.json({ sharesCount: letter.sharesCount });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Post Comment
app.post("/api/letters/:id/comment", async (req, res) => {
  try {
    const { userId, text } = req.body;
    if (!userId || !text) {
      return res.status(400).json({ error: "Author ID and comment text are required." });
    }

    const db = await readDb();
    const user = db.users.find((u: any) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const letter = db.letters.find((l: any) => l.id === req.params.id);
    if (!letter) {
      return res.status(404).json({ error: "Letter not found." });
    }

    const newComment = {
      id: "com-" + Math.random().toString(36).substring(2, 11),
      authorId: user.id,
      authorName: user.name,
      text: text,
      createdAt: new Date().toISOString(),
      likes: [],
      replies: []
    };

    if (!letter.comments) letter.comments = [];
    letter.comments.push(newComment);
    await writeDb(db);

    return res.status(201).json({ comments: letter.comments });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Like Comment
app.post("/api/letters/:id/comments/:commentId/like", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(401).json({ error: "Login required." });
    }

    const db = await readDb();
    const letter = db.letters.find((l: any) => l.id === req.params.id);
    if (!letter) {
      return res.status(404).json({ error: "Letter not found." });
    }

    const comment = (letter.comments || []).find((c: any) => c.id === req.params.commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }

    if (!comment.likes) comment.likes = [];
    const idx = comment.likes.indexOf(userId);
    if (idx === -1) {
      comment.likes.push(userId);
    } else {
      comment.likes.splice(idx, 1);
    }

    await writeDb(db);
    return res.json({ comments: letter.comments });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Post Reply to Comment
app.post("/api/letters/:id/comments/:commentId/reply", async (req, res) => {
  try {
    const { userId, text } = req.body;
    if (!userId || !text) {
      return res.status(400).json({ error: "Author ID and reply text are required." });
    }

    const db = await readDb();
    const user = db.users.find((u: any) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const letter = db.letters.find((l: any) => l.id === req.params.id);
    if (!letter) {
      return res.status(404).json({ error: "Letter not found." });
    }

    const comment = (letter.comments || []).find((c: any) => c.id === req.params.commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }

    const newReply = {
      id: "rep-" + Math.random().toString(36).substring(2, 11),
      authorId: user.id,
      authorName: user.name,
      text: text,
      createdAt: new Date().toISOString(),
      likes: []
    };

    if (!comment.replies) comment.replies = [];
    comment.replies.push(newReply);
    await writeDb(db);

    return res.status(201).json({ comments: letter.comments });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Full-stack API endpoint to refine raw thoughts into a controlled, elegant, and gentle confession letter
app.post("/api/refine", async (req, res) => {
  try {
    const { rawText, recipient, sender, tone } = req.body;

    if (!rawText) {
      return res.status(400).json({ error: "Please enter some thoughts or memories first." });
    }

    const ai = getGeminiClient();

    const systemInstruction = 
      "You are a master of romantic subtleties, writing warm, gentle, and deeply appreciative letter confessions.\n" +
      "CRITICAL RULE: You must NEVER use the word 'love', 'I love you', 'amor', 'beloved', 'darling', 'sweetheart', 'eternal', 'forever yours', or any direct romantic declarations of deep love. " +
      "Instead, focus on feelings of liking, fond appreciation, admiration, and how much you enjoy and cherish their presence. Use expressions like 'I really like you', 'I appreciate you', 'I find myself thinking of you', 'I admire you', or 'You bring a special brightness to my day'.\n" +
      "The letter should feel authentic, respectful, slightly poetic, and sincere—never cheesy, overly dramatic, or generic.\n" +
      "Output ONLY the final polished letter content. Do not include any meta-text, introductions, or surrounding markdown blocks like ```txt. Start directly with the greeting if appropriate, or just the paragraphs of the letter.";

    const prompt = `Craft a gentle, controlled confession letter on behalf of ${sender || "someone"} to ${recipient || "someone special"}.
Here are the raw thoughts/memories to incorporate gracefully:
"${rawText}"

The tone of the letter should be: ${tone || "gentle & sincere"}.
Make sure to stay strictly within the constraint: absolutely NO mention of the word 'love' or direct romantic declarations of 'I love you'. Express deep interest, fondness, admiration, and say 'I like you' or similar gentle confessions in a highly polished and touching way. Divide it into 2 to 3 short, elegant, readable paragraphs.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      },
    });

    const refinedText = response.text || "";
    return res.json({ text: refinedText.trim() });
  } catch (error: any) {
    console.error("Gemini refinement failed:", error);
    return res.status(500).json({ 
      error: error.message || "An unexpected error occurred while refining your letter. Please verify your GEMINI_API_KEY configuration." 
    });
  }
});

async function startServer() {
  // Initialize DB
  await initDb();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
