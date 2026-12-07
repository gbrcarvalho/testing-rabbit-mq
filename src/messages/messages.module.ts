import { Module } from '@nestjs/common';
import { BrokerModule } from '../broker/broker.module.js';
import { MessagesConsumer } from './messages.consumer.js';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './messages.service.js';

@Module({
  imports: [BrokerModule],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesConsumer],
})
export class MessagesModule {}
