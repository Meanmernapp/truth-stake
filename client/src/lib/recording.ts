import RecordRTC from "recordrtc";
import { apiRequest } from "./queryClient";

export class RecordingService {
  private recorder: RecordRTC | null = null;
  private stream: MediaStream | null = null;
  private liveDebateId: number | null = null;
  private startTime: Date | null = null;

  public async startRecording(stream: MediaStream, liveDebateId: number): Promise<boolean> {
    try {
      if (this.recorder) {
        await this.stopRecording();
      }

      this.stream = stream;
      this.liveDebateId = liveDebateId;
      this.startTime = new Date();

      this.recorder = new RecordRTC(stream, {
        type: 'video',
        mimeType: 'video/webm',
        bitsPerSecond: 128000, // Lower bitrate for better performance
        disableLogs: false,
        timeSlice: 1000, // Optional: capture in 1-second intervals for progress tracking
        checkForInactiveTracks: true,
        onTimeStamp: (timestamp: number) => {
          console.log(`Recording time: ${timestamp}s`);
        }
      });

      this.recorder.startRecording();
      return true;
    } catch (error) {
      console.error("Error starting recording:", error);
      this.cleanup();
      return false;
    }
  }

  public async stopRecording(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!this.recorder || !this.liveDebateId || !this.startTime) {
        this.cleanup();
        resolve(null);
        return;
      }

      this.recorder.stopRecording(async () => {
        try {
          const blob = this.recorder?.getBlob();
          
          if (!blob) {
            throw new Error("No recording data available");
          }

          // Calculate duration in seconds
          const endTime = new Date();
          const durationSeconds = Math.round((endTime.getTime() - this.startTime!.getTime()) / 1000);

          // Create a file name with timestamp
          const fileName = `debate_${this.liveDebateId}_${Date.now()}.webm`;
          
          // Upload the recording to the server
          const formData = new FormData();
          formData.append('file', blob, fileName);
          formData.append('liveDebateId', String(this.liveDebateId));
          formData.append('duration', String(durationSeconds));

          // First, upload the file to get a file path
          const uploadResponse = await fetch('/api/uploads', {
            method: 'POST',
            body: formData
          });

          if (!uploadResponse.ok) {
            throw new Error("Failed to upload recording");
          }

          const { filePath } = await uploadResponse.json();

          // Then create a recording entry in the database
          const recordingData = {
            liveDebateId: this.liveDebateId,
            filePath,
            duration: durationSeconds
          };

          const response = await apiRequest('POST', '/api/recordings', recordingData);
          const responseData = await response.json();

          this.cleanup();
          resolve(responseData && responseData.id ? filePath : null);
        } catch (error) {
          console.error("Error saving recording:", error);
          this.cleanup();
          resolve(null);
        }
      });
    });
  }

  public isRecording(): boolean {
    return this.recorder !== null && this.recorder.state !== 'stopped';
  }

  private cleanup() {
    if (this.recorder) {
      this.recorder = null;
    }
    this.stream = null;
    this.liveDebateId = null;
    this.startTime = null;
  }
}

// Create singleton instance
export const recordingService = new RecordingService();