import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

const app: Express = express();
app.use(cors());
app.use(express.json());

// Database interface
interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database
async function initializeDB() {
  const connection = await pool.getConnection();
  await connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  connection.release();
}

initializeDB().catch(console.error);

// AI initialization
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Response structure interfaces
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: string;
    resource?: string;
    [key: string]: any;
  };
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Enhanced response formatter
function formatResponse<T>(
  data: T,
  meta: {
    resource?: string;
    [key: string]: any;
  } = {}
): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  };
}

// User registration endpoint
app.post("/api/auth/register",  (req: Request, res: Response)  => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: "MISSING_FIELDS",
          message: "Username, email, and password are required"
        }
      });
    }

    const hashedPassword =  bcrypt.hash(password, 12);
    const userId = uuidv4();

    const [result] =  pool.execute(
      "INSERT INTO users (id, username, email, password_hash) VALUES (?, ?, ?, ?)",
      [userId, username, email, hashedPassword]
    );

    const responseData = {
      id: userId,
      username,
      email,
      createdAt: new Date()
    };

    res.status(201).json(
      formatResponse(responseData, {
        resource: "user",
        operation: "create"
      })
    );
  } catch (error: any) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        error: {
          code: "DUPLICATE_ENTRY",
          message: "Username or email already exists"
        }
      });
    }
    res.status(500).json({
      success: false,
      error: {
        code: "REGISTRATION_FAILED",
        message: "User registration failed"
      }
    });
  }
});

// Enhanced chat endpoint with user association
app.post("/api/chat", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, userId } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_INPUT",
          message: "Valid prompt is required"
        }
      });
    }

    // Verify user exists
    const [userRows] = await pool.execute(
      "SELECT id FROM users WHERE id = ?",
      [userId]
    );

    if (!Array.isArray(userRows) || userRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User does not exist"
        }
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.5,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2000,
      },
    });

    const chat = model.startChat({
      history: await getChatHistory(userId),
    });

    const result = await chat.sendMessage(prompt);
    const response = await result.response;
    const text = response.text();

    // Store conversation in database
    await pool.execute(
      "INSERT INTO chat_messages (id, user_id, role, content) VALUES (?, ?, ?, ?)",
      [uuidv4(), userId, "user", prompt]
    );
    
    await pool.execute(
      "INSERT INTO chat_messages (id, user_id, role, content) VALUES (?, ?, ?, ?)",
      [uuidv4(), userId, "model", text]
    );

    res.json(
      formatResponse(
        {
          message: text,
          metadata: {
            promptLength: prompt.length,
            responseLength: text.length
          }
        },
        {
          resource: "chat",
          operation: "create"
        }
      )
    );
  } catch (error) {
    next(error);
  }
});

async function getChatHistory(userId: string): Promise<any[]> {
  const [rows] = await pool.execute(
    "SELECT role, content FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 20",
    [userId]
  );
  
  return (rows as any[]).reverse().map(row => ({
    role: row.role,
    parts: [{ text: row.content }]
  }));
}

// Enhanced error handling
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Server error:", err);
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
      details: process.env.NODE_ENV === "development" ? err.stack : undefined
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});