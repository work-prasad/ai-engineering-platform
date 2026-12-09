
import { Body, Controller, Post } from '@nestjs/common';
import { ChatService } from './chat.service.js';
import { ChatRequestDto } from './dto/chat-request.dto.js';

@Controller('api/v1/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async sendMessage(
    @Body() request: ChatRequestDto,
  ): Promise<{ response: string }> {
    const response = await this.chatService.sendMessage(request.message);

    return { response };
  }
}
