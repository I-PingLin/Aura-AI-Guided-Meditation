
import { Component, ChangeDetectionStrategy, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, SessionConfig } from '../../services/gemini.service';
import { SessionData } from '../meditation-player/meditation-player.component';

@Component({
  selector: 'app-session-creator',
  templateUrl: './session-creator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class SessionCreatorComponent {
  sessionGenerated = output<SessionData>();
  
  // Form state signals
  topic = signal('letting go of anxiety');
  focus = signal<SessionConfig['focus']>('Stress Relief');
  duration = signal<SessionConfig['duration']>(5);
  visualPrompt = signal('a tranquil forest at dawn');
  aspectRatio = signal<SessionConfig['aspectRatio']>('16:9');

  isLoading = signal(false);
  error = signal<string | null>(null);

  focusOptions: SessionConfig['focus'][] = ['Stress Relief', 'Focus', 'Sleep', 'Gratitude'];
  durationOptions: SessionConfig['duration'][] = [5, 10, 15];
  aspectRatioOptions: SessionConfig['aspectRatio'][] = ['16:9', '9:16', '1:1', '4:3', '3:4'];

  constructor(private geminiService: GeminiService) {}

  async generateSession() {
    this.isLoading.set(true);
    this.error.set(null);

    const config: SessionConfig = {
      topic: this.topic(),
      focus: this.focus(),
      duration: this.duration(),
      visualPrompt: this.visualPrompt(),
      aspectRatio: this.aspectRatio(),
    };

    try {
      // Generate in parallel
      const [script, imageUrl] = await Promise.all([
        this.geminiService.generateMeditationScript(config),
        this.geminiService.generateImageUrl(config.visualPrompt, config.aspectRatio),
      ]);

      if (script && imageUrl) {
        this.sessionGenerated.emit({ script, imageUrl, duration: config.duration });
      } else {
        throw new Error('Failed to generate one or more session components.');
      }

    } catch (e: any) {
      this.error.set('Failed to generate session. Please check your connection and try again.');
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  setFocus(value: string) {
    this.focus.set(value as SessionConfig['focus']);
  }

  setDuration(value: string) {
    this.duration.set(Number(value) as SessionConfig['duration']);
  }
  
  setAspectRatio(value: string) {
    this.aspectRatio.set(value as SessionConfig['aspectRatio']);
  }
}
