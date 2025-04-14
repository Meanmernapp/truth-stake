import {
  users, User, InsertUser,
  debates, Debate, InsertDebate,
  debateArguments, Argument, InsertArgument,
  citations, Citation, InsertCitation,
  liveDebates, LiveDebate, InsertLiveDebate,
  recordings, Recording, InsertRecording
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(userId: number, amount: number): Promise<User>;
  updateUserReputation(userId: number, points: number): Promise<User>;

  // Debate methods
  getDebate(id: number): Promise<Debate | undefined>;
  getAllDebates(): Promise<Debate[]>;
  getActiveDebates(): Promise<Debate[]>;
  createDebate(debate: InsertDebate): Promise<Debate>;
  updateDebateStats(debateId: number): Promise<Debate>;

  // Argument methods
  getArgument(id: number): Promise<Argument | undefined>;
  getArgumentsByDebate(debateId: number): Promise<Argument[]>;
  getArgumentsBySide(debateId: number, side: string): Promise<Argument[]>;
  createArgument(argument: InsertArgument): Promise<Argument>;
  updateArgumentVerification(argumentId: number, status: string, analysis?: string): Promise<Argument>;
  likeArgument(argumentId: number): Promise<Argument>;

  // Citation methods
  getCitationsByArgument(argumentId: number): Promise<Citation[]>;
  createCitation(citation: InsertCitation): Promise<Citation>;
  updateCitationVerification(citationId: number, status: string, disputeReason?: string): Promise<Citation>;
  
  // Live Debate methods
  getLiveDebate(id: number): Promise<LiveDebate | undefined>;
  getLiveDebateByDebateId(debateId: number): Promise<LiveDebate | undefined>;
  getLiveDebatesByStatus(status: string): Promise<LiveDebate[]>;
  createLiveDebate(liveDebate: InsertLiveDebate): Promise<LiveDebate>;
  updateLiveDebateStatus(liveDebateId: number, status: string, startTime?: Date, endTime?: Date): Promise<LiveDebate>;
  
  // Recording methods
  getRecording(id: number): Promise<Recording | undefined>;
  getRecordingsByLiveDebate(liveDebateId: number): Promise<Recording[]>;
  createRecording(recording: InsertRecording): Promise<Recording>;
  updateRecordingStatus(recordingId: number, status: string): Promise<Recording>;
  updateRecordingTranscription(recordingId: number, transcription: string, aiSummary?: string): Promise<Recording>;
  updateRecordingHighlights(recordingId: number, highlights: any[]): Promise<Recording>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private debates: Map<number, Debate>;
  private arguments: Map<number, Argument>;
  private citations: Map<number, Citation>;
  private liveDebates: Map<number, LiveDebate>;
  private recordings: Map<number, Recording>;
  
  private userId: number;
  private debateId: number;
  private argumentId: number;
  private citationId: number;
  private liveDebateId: number;
  private recordingId: number;

  constructor() {
    this.users = new Map();
    this.debates = new Map();
    this.arguments = new Map();
    this.citations = new Map();
    this.liveDebates = new Map();
    this.recordings = new Map();
    
    this.userId = 1;
    this.debateId = 1;
    this.argumentId = 1;
    this.citationId = 1;
    this.liveDebateId = 1;
    this.recordingId = 1;
    
    // Create a demo user
    this.createUser({
      username: "demo_user",
      password: "password123"
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = { 
      ...insertUser, 
      id, 
      balance: 100,
      reputation: 0,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserBalance(userId: number, amount: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    
    const updatedUser: User = {
      ...user,
      balance: user.balance + amount
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async updateUserReputation(userId: number, points: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    
    const updatedUser: User = {
      ...user,
      reputation: (user.reputation || 0) + points
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Debate methods
  async getDebate(id: number): Promise<Debate | undefined> {
    return this.debates.get(id);
  }

  async getAllDebates(): Promise<Debate[]> {
    return Array.from(this.debates.values());
  }

  async getActiveDebates(): Promise<Debate[]> {
    const now = new Date();
    return Array.from(this.debates.values()).filter(
      (debate) => new Date(debate.endTime) > now
    );
  }

  async createDebate(insertDebate: InsertDebate): Promise<Debate> {
    const id = this.debateId++;
    const debate: Debate = {
      ...insertDebate,
      id,
      totalStake: 0,
      verifiedPercentage: 0,
      argumentsCount: 0,
      createdAt: new Date()
    };
    this.debates.set(id, debate);
    return debate;
  }

  async updateDebateStats(debateId: number): Promise<Debate> {
    const debate = await this.getDebate(debateId);
    if (!debate) {
      throw new Error("Debate not found");
    }
    
    const debateArguments = await this.getArgumentsByDebate(debateId);
    
    let totalStake = 0;
    let verifiedCount = 0;
    
    for (const arg of debateArguments) {
      totalStake += arg.stakeAmount;
      if (arg.verificationStatus === "verified") {
        verifiedCount++;
      }
    }
    
    const verifiedPercentage = debateArguments.length > 0 
      ? (verifiedCount / debateArguments.length) * 100 
      : 0;
    
    const updatedDebate: Debate = {
      ...debate,
      totalStake,
      verifiedPercentage,
      argumentsCount: debateArguments.length
    };
    
    this.debates.set(debateId, updatedDebate);
    return updatedDebate;
  }

  // Argument methods
  async getArgument(id: number): Promise<Argument | undefined> {
    return this.arguments.get(id);
  }

  async getArgumentsByDebate(debateId: number): Promise<Argument[]> {
    return Array.from(this.arguments.values()).filter(
      (argument) => argument.debateId === debateId
    );
  }

  async getArgumentsBySide(debateId: number, side: string): Promise<Argument[]> {
    return Array.from(this.arguments.values()).filter(
      (argument) => argument.debateId === debateId && argument.side === side
    );
  }

  async createArgument(insertArgument: InsertArgument): Promise<Argument> {
    const id = this.argumentId++;
    const argument: Argument = {
      ...insertArgument,
      id,
      verificationStatus: "pending",
      likesCount: 0,
      aiAnalysis: null,
      isOpeningStatement: insertArgument.isOpeningStatement || false,
      createdAt: new Date()
    };
    this.arguments.set(id, argument);
    
    // Update debate stats
    await this.updateDebateStats(insertArgument.debateId);
    
    return argument;
  }

  async updateArgumentVerification(argumentId: number, status: string, analysis?: string): Promise<Argument> {
    const argument = await this.getArgument(argumentId);
    if (!argument) {
      throw new Error("Argument not found");
    }
    
    const updatedArgument: Argument = {
      ...argument,
      verificationStatus: status,
      aiAnalysis: analysis || argument.aiAnalysis
    };
    
    this.arguments.set(argumentId, updatedArgument);
    
    // Update debate stats
    await this.updateDebateStats(argument.debateId);
    
    return updatedArgument;
  }

  async likeArgument(argumentId: number): Promise<Argument> {
    const argument = await this.getArgument(argumentId);
    if (!argument) {
      throw new Error("Argument not found");
    }
    
    const updatedArgument: Argument = {
      ...argument,
      likesCount: argument.likesCount + 1
    };
    
    this.arguments.set(argumentId, updatedArgument);
    return updatedArgument;
  }

  // Citation methods
  async getCitationsByArgument(argumentId: number): Promise<Citation[]> {
    return Array.from(this.citations.values()).filter(
      (citation) => citation.argumentId === argumentId
    );
  }

  async createCitation(insertCitation: InsertCitation): Promise<Citation> {
    const id = this.citationId++;
    const citation: Citation = {
      ...insertCitation,
      id,
      url: insertCitation.url || null,
      verificationStatus: "pending",
      disputeReason: null,
      createdAt: new Date()
    };
    this.citations.set(id, citation);
    return citation;
  }

  async updateCitationVerification(citationId: number, status: string, disputeReason?: string): Promise<Citation> {
    const citation = this.citations.get(citationId);
    if (!citation) {
      throw new Error("Citation not found");
    }
    
    const updatedCitation: Citation = {
      ...citation,
      verificationStatus: status,
      disputeReason: disputeReason || citation.disputeReason
    };
    
    this.citations.set(citationId, updatedCitation);
    return updatedCitation;
  }

  // LiveDebate methods
  async getLiveDebate(id: number): Promise<LiveDebate | undefined> {
    return this.liveDebates.get(id);
  }

  async getLiveDebateByDebateId(debateId: number): Promise<LiveDebate | undefined> {
    return Array.from(this.liveDebates.values()).find(
      (liveDebate) => liveDebate.debateId === debateId
    );
  }

  async getLiveDebatesByStatus(status: string): Promise<LiveDebate[]> {
    return Array.from(this.liveDebates.values()).filter(
      (liveDebate) => liveDebate.status === status
    );
  }

  async createLiveDebate(insertLiveDebate: InsertLiveDebate): Promise<LiveDebate> {
    const id = this.liveDebateId++;
    const liveDebate: LiveDebate = {
      ...insertLiveDebate,
      id,
      status: "scheduled",
      actualStartTime: null,
      endTime: null,
      moderatorUserId: insertLiveDebate.moderatorUserId || null,
      createdAt: new Date()
    };
    this.liveDebates.set(id, liveDebate);
    return liveDebate;
  }

  async updateLiveDebateStatus(liveDebateId: number, status: string, startTime?: Date, endTime?: Date): Promise<LiveDebate> {
    const liveDebate = await this.getLiveDebate(liveDebateId);
    if (!liveDebate) {
      throw new Error("Live debate not found");
    }
    
    const updatedLiveDebate: LiveDebate = {
      ...liveDebate,
      status,
      actualStartTime: startTime || liveDebate.actualStartTime,
      endTime: endTime || liveDebate.endTime
    };
    
    this.liveDebates.set(liveDebateId, updatedLiveDebate);
    return updatedLiveDebate;
  }

  // Recording methods
  async getRecording(id: number): Promise<Recording | undefined> {
    return this.recordings.get(id);
  }

  async getRecordingsByLiveDebate(liveDebateId: number): Promise<Recording[]> {
    return Array.from(this.recordings.values()).filter(
      (recording) => recording.liveDebateId === liveDebateId
    );
  }

  async createRecording(insertRecording: InsertRecording): Promise<Recording> {
    const id = this.recordingId++;
    const recording: Recording = {
      ...insertRecording,
      id,
      status: "processing",
      transcription: null,
      highlights: [],
      aiSummary: null,
      createdAt: new Date()
    };
    this.recordings.set(id, recording);
    return recording;
  }

  async updateRecordingStatus(recordingId: number, status: string): Promise<Recording> {
    const recording = await this.getRecording(recordingId);
    if (!recording) {
      throw new Error("Recording not found");
    }
    
    const updatedRecording: Recording = {
      ...recording,
      status
    };
    
    this.recordings.set(recordingId, updatedRecording);
    return updatedRecording;
  }

  async updateRecordingTranscription(recordingId: number, transcription: string, aiSummary?: string): Promise<Recording> {
    const recording = await this.getRecording(recordingId);
    if (!recording) {
      throw new Error("Recording not found");
    }
    
    const updatedRecording: Recording = {
      ...recording,
      transcription,
      aiSummary: aiSummary || recording.aiSummary
    };
    
    this.recordings.set(recordingId, updatedRecording);
    return updatedRecording;
  }
  
  async updateRecordingHighlights(recordingId: number, highlights: any[]): Promise<Recording> {
    const recording = await this.getRecording(recordingId);
    if (!recording) {
      throw new Error("Recording not found");
    }
    
    const updatedRecording: Recording = {
      ...recording,
      highlights
    };
    
    this.recordings.set(recordingId, updatedRecording);
    return updatedRecording;
  }
}

export const storage = new MemStorage();
