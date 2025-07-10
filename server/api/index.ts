// server/api/index.ts
import express from "express";
import { createServer } from "http";
import { registerRoutes } from "../routes";

const app = express();
registerRoutes(app);

export default app;
