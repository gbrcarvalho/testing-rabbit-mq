import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { Message } from './message.js';
import { MESSAGES_QUEUE, MessagesService } from './messages.service.js';

class PublishMessageDto {
  content: string;
}

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  async publishMessage(@Body() body: PublishMessageDto) {
    if (!body || typeof body.content !== 'string' || body.content.trim() === '') {
      throw new BadRequestException('O campo "content" é obrigatório.');
    }

    const message: Message = await this.messagesService.publish(body.content);

    return {
      result: 'Message published!',
      queue: MESSAGES_QUEUE,
      message,
    };
  }
}
