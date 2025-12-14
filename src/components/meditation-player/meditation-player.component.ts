
import { Component, ChangeDetectionStrategy, input, output, signal, computed, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SessionData {
  script: string;
  imageUrl: string;
  duration: number; // in minutes
}

type PlayerState = 'idle' | 'playing' | 'paused' | 'finished';

@Component({
  selector: 'app-meditation-player',
  templateUrl: './meditation-player.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class MeditationPlayerComponent {
  sessionData = input.required<SessionData>();
  sessionFinished = output<void>();

  playerState = signal<PlayerState>('idle');
  paragraphs = signal<string[]>([]);
  currentParagraphIndex = signal(0);
  
  private timerId: any = null;

  progress = computed(() => {
    const total = this.paragraphs().length;
    if (total === 0) return 0;
    return ((this.currentParagraphIndex() + 1) / total) * 100;
  });

  currentParagraph = computed(() => this.paragraphs()[this.currentParagraphIndex()]);

  constructor() {
    effect(() => {
      const data = this.sessionData();
      untracked(() => {
        this.initializePlayer(data);
      });
    });
  }

  initializePlayer(data: SessionData) {
    const scriptParagraphs = data.script.split('\n').filter(p => p.trim().length > 0);
    this.paragraphs.set(scriptParagraphs);
    this.currentParagraphIndex.set(0);
    this.playerState.set('idle');
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  play() {
    this.playerState.set('playing');
    const totalDurationSeconds = this.sessionData().duration * 60;
    const interval = totalDurationSeconds / this.paragraphs().length * 1000;

    this.timerId = setInterval(() => {
      this.currentParagraphIndex.update(i => {
        if (i < this.paragraphs().length - 1) {
          return i + 1;
        } else {
          this.finish();
          return i;
        }
      });
    }, interval);
  }

  pause() {
    this.playerState.set('paused');
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  finish() {
    this.playerState.set('finished');
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  goBack() {
    this.finish();
    this.sessionFinished.emit();
  }
}
