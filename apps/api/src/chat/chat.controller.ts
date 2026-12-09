
import { Body, Controller, Post } from '@nestjs/common';
import { ChatService } from './chat.service.js';
import { ChatRequestDto } from './dto/chat-request.dto.js';
import type { ExpenseSummary } from './schemas/expense-summary.schema.js';

@Controller('api/v1/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async sendMessage(
    @Body() request: ChatRequestDto,
  ): Promise<{ response: ExpenseSummary }> {
    const response = await this.chatService.sendMessage(request.message);

    return { response };
  }
}
