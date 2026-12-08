import { STORY_DIALOGUES, BOTTLE_LETTERS } from '../data/storyData.js';

export class StorySystem {
  constructor() {
    this.triggered = new Set();
    this.foundLetters = []; // array of letter IDs (1..6)
    this.queue = [];
    this.activeLine = null;
    this.visibleChars = 0;
    this.charTimer = 0;
    this.endingCompleted = false;
    this.onDialogueChange = null;
    this.onOpenLetter = null;
  }

  isDialogueOpen() {
    return this.activeLine !== null;
  }

  triggerMilestone(key) {
    if (this.triggered.has(key)) return false;
    const lines = STORY_DIALOGUES[key];
    if (!lines) return false;
    this.triggered.add(key);
    this.enqueueLines(lines);
    return true;
  }

  enqueueLines(lines) {
    for (const l of lines) this.queue.push(l);
    if (!this.activeLine) this._nextLine();
  }

  _nextLine() {
    if (this.queue.length === 0) {
      this.activeLine = null;
      if (this.onDialogueChange) this.onDialogueChange(null);
      return;
    }
    this.activeLine = this.queue.shift();
    this.visibleChars = 0;
    this.charTimer = 0;
    if (this.onDialogueChange) this.onDialogueChange(this.getRenderState());
  }

  advance(audio) {
    if (!this.activeLine) return;
    if (this.visibleChars < this.activeLine.text.length) {
      this.visibleChars = this.activeLine.text.length;
      if (this.onDialogueChange) this.onDialogueChange(this.getRenderState());
      return;
    }
    audio.playUiClick();
    this._nextLine();
  }

  update(dt, audio) {
    if (!this.activeLine) return;
    if (this.visibleChars < this.activeLine.text.length) {
      this.charTimer += dt;
      const charsPerSec = 42;
      while (this.charTimer >= 1 / charsPerSec && this.visibleChars < this.activeLine.text.length) {
        this.charTimer -= 1 / charsPerSec;
        this.visibleChars += 1;
        if (this.visibleChars % 3 === 0) audio.playTypeTick();
      }
      if (this.onDialogueChange) this.onDialogueChange(this.getRenderState());
    }
  }

  getRenderState() {
    if (!this.activeLine) return null;
    return {
      speaker: this.activeLine.speaker,
      portrait: this.activeLine.portrait,
      text: this.activeLine.text.slice(0, this.visibleChars),
      done: this.visibleChars >= this.activeLine.text.length
    };
  }

  collectLetter(preferredId = null) {
    let targetId = preferredId;
    if (!targetId || this.foundLetters.includes(targetId)) {
      const unread = BOTTLE_LETTERS.find(l => !this.foundLetters.includes(l.id));
      if (!unread) return null;
      targetId = unread.id;
    }
    if (!this.foundLetters.includes(targetId)) {
      this.foundLetters.push(targetId);
      this.foundLetters.sort((a, b) => a - b);
    }
    const letter = BOTTLE_LETTERS.find(l => l.id === targetId);
    if (this.onOpenLetter && letter) this.onOpenLetter(letter);
    return letter;
  }

  getUnreadCount() {
    return BOTTLE_LETTERS.length - this.foundLetters.length;
  }

  serialize() {
    return {
      triggered: Array.from(this.triggered),
      foundLetters: this.foundLetters,
      endingCompleted: this.endingCompleted
    };
  }

  deserialize(data) {
    if (!data) return;
    this.triggered = new Set(data.triggered || []);
    this.foundLetters = data.foundLetters || [];
    this.endingCompleted = !!data.endingCompleted;
  }
}
