
import { Component, ChangeDetectionStrategy, output, signal, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../../services/gemini.service';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class ChatbotComponent {
  closeChat = output<void>();

  messages = signal<Message[]>([{ sender: 'bot', text: "Hello! I'm Aura. How can I help you on your wellness journey today?" }]);
  userInput = signal('');
  isLoading = signal(false);
  
  chatContainer = viewChild<ElementRef<HTMLDivElement>>('chatContainer');

  constructor(private geminiService: GeminiService) {
    this.geminiService.startChat();
    
    afterNextRender(() => {
        this.scrollToBottom();
    });
  }

  async sendMessage() {
    const messageText = this.userInput().trim();
    if (!messageText || this.isLoading()) return;

    // Add user message to chat
    this.messages.update(m => [...m, { sender: 'user', text: messageText }]);
    this.userInput.set('');
    this.isLoading.set(true);
    this.scrollToBottom();

    // Get bot response
    const botResponse = await this.geminiService.sendMessage(messageText);
    this.messages.update(m => [...m, { sender: 'bot', text: botResponse }]);
    this.isLoading.set(false);
    this.scrollToBottom();
  }
  
  private scrollToBottom(): void {
    const container = this.chatContainer()?.nativeElement;
    if (container) {
        setTimeout(() => container.scrollTop = container.scrollHeight, 0);
    }
  }
}
