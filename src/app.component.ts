
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SessionCreatorComponent } from './components/session-creator/session-creator.component';
import { MeditationPlayerComponent, SessionData } from './components/meditation-player/meditation-player.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';

type View = 'creator' | 'player';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, SessionCreatorComponent, MeditationPlayerComponent, ChatbotComponent],
})
export class AppComponent {
  view = signal<View>('creator');
  sessionData = signal<SessionData | null>(null);
  isChatOpen = signal(false);

  onSessionGenerated(data: SessionData) {
    this.sessionData.set(data);
    this.view.set('player');
  }

  onSessionFinished() {
    this.sessionData.set(null);
    this.view.set('creator');
  }

  toggleChat() {
    this.isChatOpen.update(open => !open);
  }
}
