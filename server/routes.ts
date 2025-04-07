import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertUserSchema, 
  insertDebateSchema, 
  insertArgumentSchema, 
  insertCitationSchema 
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

  // Create server
  const httpServer = createServer(app);
  return httpServer;
}
