import { Controller, Post, Get, Body, Param, UseGuards, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AsyncService, AsyncRequest } from './async.service';
import { SubmitApplicationDto } from './dto/submit-application.dto';

@ApiTags('Asynchronous Operations')
@Controller('applications')
@UseGuards(ThrottlerGuard)
export class AsyncController {
  constructor(private asyncService: AsyncService) {}

  @Post('submit-async')
  @ApiOperation({ summary: 'Submit insurance application asynchronously (returns request ID)' })
  @ApiHeader({
    name: 'x-user-role',
    description: 'User role (admin or user) — required for RBAC',
    required: true,
    example: 'user',
  })
  @ApiResponse({
    status: 202,
    description: 'Application submitted for async processing. Returns requestId to poll status.',
    schema: {
      type: 'object',
      properties: {
        requestId: { type: 'string', description: 'UUID to track async operation' },
        statusUrl: { type: 'string', description: 'Endpoint to check status' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized — x-user-role header missing or invalid',
  })
  async submitApplicationAsync(
    @Body() body: SubmitApplicationDto,
  ) {
    if (!body.productId || !body.location) {
      throw new BadRequestException('productId and location are required');
    }

    const requestId = this.asyncService.createRequest({
      productId: body.productId,
      location: body.location,
      applicantName: body.applicantName,
      applicantEmail: body.applicantEmail,
      submittedAt: new Date().toISOString(),
    });

    return {
      requestId,
      statusUrl: `/applications/${requestId}/status`,
      message: 'Application submitted for processing. Use requestId to check status.',
    };
  }

  @Get(':requestId/status')
  @ApiOperation({ summary: 'Check status of async application submission' })
  @ApiHeader({
    name: 'x-user-role',
    description: 'User role (admin or user) — required for RBAC',
    required: true,
    example: 'user',
  })
  @ApiResponse({
    status: 200,
    description: 'Async request status',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        status: { type: 'string', enum: ['pending', 'processing', 'completed', 'failed'] },
        data: { type: 'object' },
        result: { type: 'object' },
        error: { type: 'string' },
        createdAt: { type: 'string' },
        completedAt: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized — x-user-role header missing or invalid',
  })
  @ApiResponse({
    status: 404,
    description: 'Request not found',
  })
  async getApplicationStatus(@Param('requestId') requestId: string) {
    if (!requestId || requestId.length === 0) {
      throw new BadRequestException('requestId is required');
    }

    const request = this.asyncService.getRequest(requestId);
    if (!request) {
      throw new NotFoundException(`Request with ID ${requestId} not found`);
    }

    return request;
  }

  @Get()
  @ApiOperation({ summary: 'List all async applications' })
  @ApiHeader({
    name: 'x-user-role',
    description: 'User role (admin or user) — required for RBAC',
    required: true,
    example: 'user',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all async application submissions',
    isArray: true,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized — x-user-role header missing or invalid',
  })
  async listApplications() {
    return this.asyncService.getAllRequests();
  }
}
