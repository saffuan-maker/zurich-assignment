import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

export interface AsyncRequest {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  data?: any;
  result?: any;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

@Injectable()
export class AsyncService {
  private requests: Map<string, AsyncRequest> = new Map();

  createRequest(data: any): string {
    const id = randomUUID();
    const request: AsyncRequest = {
      id,
      status: 'pending',
      data,
      createdAt: new Date(),
    };
    this.requests.set(id, request);

    // Simulate async processing (in real world: queue job, worker process, etc.)
    this.processAsync(id);

    return id;
  }

  private async processAsync(id: string) {
    const request = this.requests.get(id);
    if (!request) return;

    request.status = 'processing';

    try {
      // Simulate work delay (e.g., underwriting, validation, etc.)
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // Simulate successful completion
      request.status = 'completed';
      request.result = {
        applicationId: id,
        message: 'Application processed successfully',
        decision: Math.random() > 0.3 ? 'approved' : 'pending_review',
      };
      request.completedAt = new Date();
    } catch (error) {
      request.status = 'failed';
      request.error = error instanceof Error ? error.message : 'Unknown error';
      request.completedAt = new Date();
    }
  }

  getRequest(id: string): AsyncRequest | undefined {
    return this.requests.get(id);
  }

  getAllRequests(): AsyncRequest[] {
    return Array.from(this.requests.values());
  }
}
