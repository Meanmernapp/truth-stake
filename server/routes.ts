import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import multer from "multer";
import Stripe from "stripe";

// Extended WebSocket interface with our custom properties
interface ExtendedWebSocket extends WebSocket {
  userId?: number;
  username?: string;
  role?: string;
}
import { 
  insertUserSchema, 
  insertDebateSchema, 
  insertArgumentSchema, 
  insertCitationSchema,
  insertLiveDebateSchema,
  insertRecordingSchema
} from "@shared/schema";
import { analyzeArgument, verifyCitation } from "./lib/anthropic";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(userData.username);
      
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const user = await storage.createUser(userData);
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating user" });
    }
  });

  app.post("/api/users/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Don't return password in response
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Error logging in" });
    }
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Error fetching user" });
    }
  });

  // Debate routes
  app.get("/api/debates", async (req: Request, res: Response) => {
    try {
      const activeOnly = req.query.active === "true";
      
      const debates = activeOnly 
        ? await storage.getActiveDebates()
        : await storage.getAllDebates();
      
      res.status(200).json(debates);
    } catch (error) {
      res.status(500).json({ message: "Error fetching debates" });
    }
  });

  app.get("/api/debates/:id", async (req: Request, res: Response) => {
    try {
      const debateId = parseInt(req.params.id);
      
      if (isNaN(debateId)) {
        return res.status(400).json({ message: "Invalid debate ID" });
      }
      
      const debate = await storage.getDebate(debateId);
      
      if (!debate) {
        return res.status(404).json({ message: "Debate not found" });
      }
      
      res.status(200).json(debate);
    } catch (error) {
      res.status(500).json({ message: "Error fetching debate" });
    }
  });

  app.post("/api/debates", async (req: Request, res: Response) => {
    try {
      const debateData = insertDebateSchema.parse(req.body);
      
      // Verify creator exists
      const creator = await storage.getUser(debateData.creatorId);
      if (!creator) {
        return res.status(404).json({ message: "Creator not found" });
      }
      
      const debate = await storage.createDebate(debateData);
      res.status(201).json(debate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid debate data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating debate" });
    }
  });

  // Argument routes
  app.get("/api/debates/:debateId/arguments", async (req: Request, res: Response) => {
    try {
      const debateId = parseInt(req.params.debateId);
      
      if (isNaN(debateId)) {
        return res.status(400).json({ message: "Invalid debate ID" });
      }
      
      const side = req.query.side as string;
      
      let debateArguments;
      if (side === "proponent" || side === "opponent") {
        debateArguments = await storage.getArgumentsBySide(debateId, side);
      } else {
        debateArguments = await storage.getArgumentsByDebate(debateId);
      }
      
      res.status(200).json(debateArguments);
    } catch (error) {
      res.status(500).json({ message: "Error fetching arguments" });
    }
  });

  app.post("/api/arguments", async (req: Request, res: Response) => {
    try {
      const argumentData = insertArgumentSchema.parse(req.body);
      
      // Verify debate exists
      const debate = await storage.getDebate(argumentData.debateId);
      if (!debate) {
        return res.status(404).json({ message: "Debate not found" });
      }
      
      // Verify user exists
      const user = await storage.getUser(argumentData.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check if user has enough balance
      if (user.balance < argumentData.stakeAmount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      
      // Deduct stake from user balance
      await storage.updateUserBalance(user.id, -argumentData.stakeAmount);
      
      // Create argument
      const argument = await storage.createArgument(argumentData);
      
      res.status(201).json(argument);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid argument data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating argument" });
    }
  });

  app.post("/api/arguments/:id/like", async (req: Request, res: Response) => {
    try {
      const argumentId = parseInt(req.params.id);
      
      if (isNaN(argumentId)) {
        return res.status(400).json({ message: "Invalid argument ID" });
      }
      
      const argument = await storage.getArgument(argumentId);
      
      if (!argument) {
        return res.status(404).json({ message: "Argument not found" });
      }
      
      const updatedArgument = await storage.likeArgument(argumentId);
      
      res.status(200).json(updatedArgument);
    } catch (error) {
      res.status(500).json({ message: "Error liking argument" });
    }
  });

  app.post("/api/arguments/:id/verify", async (req: Request, res: Response) => {
    try {
      const argumentId = parseInt(req.params.id);
      
      if (isNaN(argumentId)) {
        return res.status(400).json({ message: "Invalid argument ID" });
      }
      
      const argument = await storage.getArgument(argumentId);
      
      if (!argument) {
        return res.status(404).json({ message: "Argument not found" });
      }
      
      // Get citations for this argument
      const citations = await storage.getCitationsByArgument(argumentId);
      
      // Use Anthropic Claude to analyze the argument
      const analysis = await analyzeArgument(argument.content, citations);
      
      // Update argument verification status
      const updatedArgument = await storage.updateArgumentVerification(
        argumentId, 
        analysis.status, 
        analysis.analysis
      );
      
      // Reward or penalize based on verification status
      const user = await storage.getUser(argument.userId);
      if (user) {
        let rewardAmount = 0;
        
        if (analysis.status === "verified") {
          // Reward 20% of stake for verified arguments
          rewardAmount = argument.stakeAmount * 0.2;
        } else if (analysis.status === "disputed") {
          // Penalize 10% of stake for disputed arguments
          rewardAmount = argument.stakeAmount * -0.1;
        }
        
        if (rewardAmount !== 0) {
          await storage.updateUserBalance(user.id, rewardAmount);
        }
      }
      
      res.status(200).json(updatedArgument);
    } catch (error) {
      res.status(500).json({ message: "Error verifying argument" });
    }
  });

  // Citation routes
  app.get("/api/arguments/:argumentId/citations", async (req: Request, res: Response) => {
    try {
      const argumentId = parseInt(req.params.argumentId);
      
      if (isNaN(argumentId)) {
        return res.status(400).json({ message: "Invalid argument ID" });
      }
      
      const citations = await storage.getCitationsByArgument(argumentId);
      
      res.status(200).json(citations);
    } catch (error) {
      res.status(500).json({ message: "Error fetching citations" });
    }
  });

  app.post("/api/citations", async (req: Request, res: Response) => {
    try {
      const citationData = insertCitationSchema.parse(req.body);
      
      // Verify argument exists
      const argument = await storage.getArgument(citationData.argumentId);
      if (!argument) {
        return res.status(404).json({ message: "Argument not found" });
      }
      
      // Create citation
      const citation = await storage.createCitation(citationData);
      
      // Verify citation using Anthropic Claude
      const verification = await verifyCitation({
        title: citation.title,
        source: citation.source,
        url: citation.url,
        description: citation.description
      });
      
      // Update citation verification status
      const updatedCitation = await storage.updateCitationVerification(
        citation.id,
        verification.status,
        verification.reason
      );
      
      res.status(201).json(updatedCitation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid citation data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating citation" });
    }
  });

  // Live Debate routes
  app.get("/api/live-debates", async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string;
      let liveDebates;
      
      if (status && ["scheduled", "live", "completed"].includes(status)) {
        liveDebates = await storage.getLiveDebatesByStatus(status);
      } else {
        // Return all live debates by getting each status and combining
        const scheduled = await storage.getLiveDebatesByStatus("scheduled");
        const live = await storage.getLiveDebatesByStatus("live");
        const completed = await storage.getLiveDebatesByStatus("completed");
        liveDebates = [...scheduled, ...live, ...completed];
      }
      
      res.status(200).json(liveDebates);
    } catch (error) {
      res.status(500).json({ message: "Error fetching live debates" });
    }
  });

  app.get("/api/live-debates/:id", async (req: Request, res: Response) => {
    try {
      const liveDebateId = parseInt(req.params.id);
      
      if (isNaN(liveDebateId)) {
        return res.status(400).json({ message: "Invalid live debate ID" });
      }
      
      const liveDebate = await storage.getLiveDebate(liveDebateId);
      
      if (!liveDebate) {
        return res.status(404).json({ message: "Live debate not found" });
      }
      
      res.status(200).json(liveDebate);
    } catch (error) {
      res.status(500).json({ message: "Error fetching live debate" });
    }
  });

  app.get("/api/debates/:debateId/live", async (req: Request, res: Response) => {
    try {
      const debateId = parseInt(req.params.debateId);
      
      if (isNaN(debateId)) {
        return res.status(400).json({ message: "Invalid debate ID" });
      }
      
      const liveDebate = await storage.getLiveDebateByDebateId(debateId);
      
      if (!liveDebate) {
        return res.status(404).json({ message: "Live debate not found for this debate" });
      }
      
      res.status(200).json(liveDebate);
    } catch (error) {
      res.status(500).json({ message: "Error fetching live debate" });
    }
  });

  app.post("/api/live-debates", async (req: Request, res: Response) => {
    try {
      const liveDebateData = insertLiveDebateSchema.parse(req.body);
      
      // Verify debate exists
      const debate = await storage.getDebate(liveDebateData.debateId);
      if (!debate) {
        return res.status(404).json({ message: "Debate not found" });
      }
      
      // Verify users exist
      const proponent = await storage.getUser(liveDebateData.proponentUserId);
      if (!proponent) {
        return res.status(404).json({ message: "Proponent user not found" });
      }
      
      const opponent = await storage.getUser(liveDebateData.opponentUserId);
      if (!opponent) {
        return res.status(404).json({ message: "Opponent user not found" });
      }
      
      // Verify moderator exists if provided
      if (liveDebateData.moderatorUserId) {
        const moderator = await storage.getUser(liveDebateData.moderatorUserId);
        if (!moderator) {
          return res.status(404).json({ message: "Moderator user not found" });
        }
      }
      
      // Create a room ID (use a UUID or similar)
      const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      
      const liveDebate = await storage.createLiveDebate({
        ...liveDebateData,
        roomId
      });
      
      res.status(201).json(liveDebate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid live debate data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating live debate" });
    }
  });

  app.patch("/api/live-debates/:id/status", async (req: Request, res: Response) => {
    try {
      const liveDebateId = parseInt(req.params.id);
      
      if (isNaN(liveDebateId)) {
        return res.status(400).json({ message: "Invalid live debate ID" });
      }
      
      const { status } = req.body;
      
      if (!status || !["scheduled", "live", "completed"].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be one of: scheduled, live, completed" });
      }
      
      const liveDebate = await storage.getLiveDebate(liveDebateId);
      if (!liveDebate) {
        return res.status(404).json({ message: "Live debate not found" });
      }
      
      let startTime: Date | undefined;
      let endTime: Date | undefined;
      
      if (status === "live" && liveDebate.status !== "live") {
        startTime = new Date();
      } else if (status === "completed" && liveDebate.status !== "completed") {
        endTime = new Date();
      }
      
      const updatedLiveDebate = await storage.updateLiveDebateStatus(
        liveDebateId,
        status,
        startTime,
        endTime
      );
      
      res.status(200).json(updatedLiveDebate);
    } catch (error) {
      res.status(500).json({ message: "Error updating live debate status" });
    }
  });

  // Recording routes
  app.get("/api/recordings/:id", async (req: Request, res: Response) => {
    try {
      const recordingId = parseInt(req.params.id);
      
      if (isNaN(recordingId)) {
        return res.status(400).json({ message: "Invalid recording ID" });
      }
      
      const recording = await storage.getRecording(recordingId);
      
      if (!recording) {
        return res.status(404).json({ message: "Recording not found" });
      }
      
      res.status(200).json(recording);
    } catch (error) {
      res.status(500).json({ message: "Error fetching recording" });
    }
  });

  app.get("/api/live-debates/:liveDebateId/recordings", async (req: Request, res: Response) => {
    try {
      const liveDebateId = parseInt(req.params.liveDebateId);
      
      if (isNaN(liveDebateId)) {
        return res.status(400).json({ message: "Invalid live debate ID" });
      }
      
      const recordings = await storage.getRecordingsByLiveDebate(liveDebateId);
      
      res.status(200).json(recordings);
    } catch (error) {
      res.status(500).json({ message: "Error fetching recordings" });
    }
  });

  app.post("/api/recordings", async (req: Request, res: Response) => {
    try {
      const recordingData = insertRecordingSchema.parse(req.body);
      
      // Verify live debate exists
      const liveDebate = await storage.getLiveDebate(recordingData.liveDebateId);
      if (!liveDebate) {
        return res.status(404).json({ message: "Live debate not found" });
      }
      
      const recording = await storage.createRecording(recordingData);
      
      res.status(201).json(recording);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid recording data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating recording" });
    }
  });

  app.patch("/api/recordings/:id/transcription", async (req: Request, res: Response) => {
    try {
      const recordingId = parseInt(req.params.id);
      
      if (isNaN(recordingId)) {
        return res.status(400).json({ message: "Invalid recording ID" });
      }
      
      const { transcription, aiSummary } = req.body;
      
      if (!transcription) {
        return res.status(400).json({ message: "Transcription is required" });
      }
      
      const recording = await storage.getRecording(recordingId);
      if (!recording) {
        return res.status(404).json({ message: "Recording not found" });
      }
      
      const updatedRecording = await storage.updateRecordingTranscription(
        recordingId,
        transcription,
        aiSummary
      );
      
      res.status(200).json(updatedRecording);
    } catch (error) {
      res.status(500).json({ message: "Error updating recording transcription" });
    }
  });

  app.patch("/api/recordings/:id/highlights", async (req: Request, res: Response) => {
    try {
      const recordingId = parseInt(req.params.id);
      
      if (isNaN(recordingId)) {
        return res.status(400).json({ message: "Invalid recording ID" });
      }
      
      const { highlights } = req.body;
      
      if (!Array.isArray(highlights)) {
        return res.status(400).json({ message: "Highlights must be an array" });
      }
      
      const recording = await storage.getRecording(recordingId);
      if (!recording) {
        return res.status(404).json({ message: "Recording not found" });
      }
      
      const updatedRecording = await storage.updateRecordingHighlights(
        recordingId,
        highlights
      );
      
      res.status(200).json(updatedRecording);
    } catch (error) {
      res.status(500).json({ message: "Error updating recording highlights" });
    }
  });

  // Payment routes
  app.post("/api/payments/create-intent", async (req: Request, res: Response) => {
    try {
      const { amount, metadata } = req.body;
      
      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ message: "Valid amount is required" });
      }
      
      // Convert dollar amount to cents for Stripe
      const amountInCents = Math.round(amount * 100);
      
      // Import dynamically to avoid loading if STRIPE_SECRET_KEY is not set
      const { createPaymentIntent } = await import('./lib/stripe');
      
      const { clientSecret } = await createPaymentIntent(amountInCents, metadata);
      
      res.status(200).json({ clientSecret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      
      // Check if it's a Stripe error
      if (error.type && error.type.startsWith('Stripe')) {
        return res.status(400).json({ message: error.message });
      }
      
      res.status(500).json({ message: "Error processing payment" });
    }
  });
  
  app.post("/api/payments/add-funds", async (req: Request, res: Response) => {
    try {
      const { userId, amount, paymentIntentId } = req.body;
      
      if (!userId || !amount || !paymentIntentId) {
        return res.status(400).json({ message: "User ID, amount, and payment intent ID are required" });
      }
      
      // Retrieve the user
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Import stripe dynamically
      const { getPaymentIntent } = await import('./lib/stripe');
      
      // Verify payment is successful
      const paymentIntent = await getPaymentIntent(paymentIntentId);
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({ message: "Payment has not been completed" });
      }
      
      // Add funds to user's balance
      const updatedUser = await storage.updateUserBalance(userId, amount);
      
      // Return updated user (without password)
      const { password, ...userWithoutPassword } = updatedUser;
      
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      console.error("Error adding funds to user:", error);
      res.status(500).json({ message: "Error processing funds" });
    }
  });
  
  // File upload routes
  // Set up multer storage configuration
  const uploadsDir = path.join(process.cwd(), 'uploads');
  // Create uploads directory if it doesn't exist
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Configure storage
  const storage2 = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
      // Generate a unique filename to prevent overwriting
      const uniquePrefix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
      const ext = path.extname(file.originalname);
      cb(null, `${uniquePrefix}${ext}`);
    }
  });

  const upload = multer({ storage: storage2 });

  app.post('/api/uploads', upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const filePath = path.relative(process.cwd(), req.file.path);
      
      res.status(201).json({ filePath });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: 'Error uploading file' });
    }
  });

  // Create server
  const httpServer = createServer(app);
  
  // Create WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store connected clients by room ID
  const rooms = new Map<string, Set<ExtendedWebSocket>>();
  
  wss.on('connection', (ws: ExtendedWebSocket, req) => {
    console.log('WebSocket client connected');
    
    // Parse URL to get room ID
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const roomId = url.searchParams.get('roomId');
    
    if (!roomId) {
      console.log('No room ID provided, closing connection');
      ws.close(1008, 'Room ID is required');
      return;
    }
    
    // Add client to room
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    const room = rooms.get(roomId)!;
    room.add(ws);
    
    // Set user info if provided
    const userId = url.searchParams.get('userId');
    const username = url.searchParams.get('username');
    const role = url.searchParams.get('role');
    
    if (userId && username && role) {
      ws.userId = parseInt(userId);
      ws.username = username;
      ws.role = role;
      
      // Notify others that user joined
      broadcastToRoom(roomId, {
        type: 'user-joined',
        userId: ws.userId,
        username: ws.username,
        role: ws.role,
        timestamp: new Date().toISOString()
      }, ws);
    }
    
    // Handle messages
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log(`Received message in room ${roomId}:`, data);
        
        // Add sender info and timestamp
        data.senderId = ws.userId;
        data.senderName = ws.username;
        data.senderRole = ws.role;
        data.timestamp = new Date().toISOString();
        
        // Broadcast to other clients in room
        broadcastToRoom(roomId, data, ws);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });
    
    // Handle disconnection
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      
      // Remove from room
      if (rooms.has(roomId)) {
        const room = rooms.get(roomId)!;
        room.delete(ws);
        
        // Clean up empty rooms
        if (room.size === 0) {
          rooms.delete(roomId);
        } else if (ws.userId && ws.username) {
          // Notify others that user left
          broadcastToRoom(roomId, {
            type: 'user-left',
            userId: ws.userId,
            username: ws.username,
            timestamp: new Date().toISOString()
          });
        }
      }
    });
  });
  
  // Helper function to broadcast to all clients in a room except sender
  function broadcastToRoom(roomId: string, data: any, exclude?: ExtendedWebSocket) {
    if (!rooms.has(roomId)) return;
    
    const room = rooms.get(roomId)!;
    const message = JSON.stringify(data);
    
    room.forEach((client) => {
      if (client !== exclude && client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
  
  return httpServer;
}
