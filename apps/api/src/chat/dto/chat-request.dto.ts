
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export enum ChatTask {
  GENERAL_CHAT = 'general_chat',
  EXPENSE_ANALYSIS = 'expense_analysis',
}

export class ChatRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message: string;

  @IsEnum(ChatTask)
  task: ChatTask;
}
