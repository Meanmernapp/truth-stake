import SimplePeer from "simple-peer";

export type PeerConnection = {
  peer: SimplePeer.Instance;
  userId: number;
  username: string;
  role: string;
  stream?: MediaStream;
};

export class WebRTCService {
  private socket: WebSocket | null = null;
  private localStream: MediaStream | null = null;
  private peers: Map<number, PeerConnection> = new Map();
  private onConnectionsChanged: ((peers: Map<number, PeerConnection>) => void) | null = null;
  private onDataReceived: ((data: any, senderId: number) => void) | null = null;
  private userId: number | null = null;
  private username: string | null = null;
  private role: string | null = null;

  constructor() {
    this.handleSocketMessage = this.handleSocketMessage.bind(this);
    this.createPeer = this.createPeer.bind(this);
    this.handlePeerSignal = this.handlePeerSignal.bind(this);
    this.handlePeerConnect = this.handlePeerConnect.bind(this);
    this.handlePeerData = this.handlePeerData.bind(this);
    this.handlePeerStream = this.handlePeerStream.bind(this);
    this.handlePeerClose = this.handlePeerClose.bind(this);
  }

  public async joinRoom(
    roomId: string, 
    userId: number, 
    username: string, 
    role: string,
    audio: boolean = true, 
    video: boolean = true
  ): Promise<MediaStream | null> {
    try {
      // Store user info
      this.userId = userId;
      this.username = username;
      this.role = role;

      // Get media stream
      this.localStream = await navigator.mediaDevices.getUserMedia({ 
        audio,
        video
      });

      // Connect to WebSocket
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws?roomId=${roomId}&userId=${userId}&username=${username}&role=${role}`;
      this.socket = new WebSocket(wsUrl);
      
      // Set up socket listeners
      this.socket.onopen = () => {
        console.log("WebSocket connected");
      };
      
      this.socket.onmessage = this.handleSocketMessage;
      
      this.socket.onclose = () => {
        console.log("WebSocket disconnected");
        this.cleanup();
      };
      
      this.socket.onerror = (error) => {
        console.error("WebSocket error:", error);
      };
      
      return this.localStream;
    } catch (error) {
      console.error("Error joining room:", error);
      this.cleanup();
      return null;
    }
  }

  public leaveRoom() {
    this.socket?.close();
    this.cleanup();
  }

  public toggleAudio(enabled: boolean): void {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  public toggleVideo(enabled: boolean): void {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  public setOnConnectionsChanged(callback: (peers: Map<number, PeerConnection>) => void) {
    this.onConnectionsChanged = callback;
  }

  public setOnDataReceived(callback: (data: any, senderId: number) => void) {
    this.onDataReceived = callback;
  }

  public sendData(data: any) {
    // Send to all peers
    this.peers.forEach((connection) => {
      connection.peer.send(JSON.stringify(data));
    });
  }

  private handleSocketMessage(event: MessageEvent) {
    try {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'user-joined':
          if (message.userId !== this.userId) {
            // Create new peer for the user who joined
            this.createPeer(message.userId, message.username, message.role, false);
            
            // Send signal to the new user
            this.socket?.send(JSON.stringify({
              type: 'signal-request',
              targetUserId: message.userId
            }));
          }
          break;
          
        case 'signal-request':
          if (message.targetUserId === this.userId) {
            // Create new peer for the requesting user
            this.createPeer(message.senderId, message.senderName, message.senderRole, true);
          }
          break;
          
        case 'signal':
          if (message.targetUserId === this.userId) {
            const connection = this.peers.get(message.senderId);
            if (connection) {
              connection.peer.signal(message.signal);
            }
          }
          break;
          
        case 'user-left':
          if (message.userId !== this.userId) {
            const connection = this.peers.get(message.userId);
            if (connection) {
              connection.peer.destroy();
              this.peers.delete(message.userId);
              this.notifyConnectionsChanged();
            }
          }
          break;
      }
    } catch (error) {
      console.error("Error handling socket message:", error);
    }
  }

  private createPeer(
    userId: number, 
    username: string, 
    role: string, 
    initiator: boolean
  ): PeerConnection {
    try {
      // Create new peer
      const peer = new SimplePeer({
        initiator,
        trickle: true,
        stream: this.localStream || undefined
      });
      
      // Set up peer listeners
      peer.on('signal', (signal) => this.handlePeerSignal(signal, userId));
      peer.on('connect', () => this.handlePeerConnect(userId));
      peer.on('data', (data) => this.handlePeerData(data, userId));
      peer.on('stream', (stream) => this.handlePeerStream(stream, userId));
      peer.on('close', () => this.handlePeerClose(userId));
      peer.on('error', (err) => console.error(`Peer error for user ${userId}:`, err));
      
      // Store peer connection
      const connection: PeerConnection = { peer, userId, username, role };
      this.peers.set(userId, connection);
      
      return connection;
    } catch (error) {
      console.error(`Error creating peer for user ${userId}:`, error);
      throw error;
    }
  }

  private handlePeerSignal(signal: SimplePeer.SignalData, userId: number) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'signal',
        targetUserId: userId,
        signal
      }));
    }
  }

  private handlePeerConnect(userId: number) {
    console.log(`Connected to peer ${userId}`);
  }

  private handlePeerData(data: any, userId: number) {
    try {
      const parsed = JSON.parse(data.toString());
      this.onDataReceived?.(parsed, userId);
    } catch (error) {
      console.error("Error parsing peer data:", error);
    }
  }

  private handlePeerStream(stream: MediaStream, userId: number) {
    const connection = this.peers.get(userId);
    if (connection) {
      connection.stream = stream;
      this.notifyConnectionsChanged();
    }
  }

  private handlePeerClose(userId: number) {
    this.peers.delete(userId);
    this.notifyConnectionsChanged();
  }

  private notifyConnectionsChanged() {
    this.onConnectionsChanged?.(this.peers);
  }

  private cleanup() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    
    // Close all peer connections
    this.peers.forEach((connection) => {
      connection.peer.destroy();
    });
    
    this.peers.clear();
    this.socket = null;
    this.notifyConnectionsChanged();
  }
}

// Create singleton instance
export const webRTCService = new WebRTCService();