const ANGULAR_TETRIS_STORAGE_KEY = 'ANGULAR_TETRIS';
export class LocalStorageService {
  constructor() {}

  static setMaxPoint(max: number) {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(ANGULAR_TETRIS_STORAGE_KEY, `${max}`);
    } catch {}
  }

  static get maxPoint(): number {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return 0;
    }
    try {
      let max = parseInt(localStorage.getItem(ANGULAR_TETRIS_STORAGE_KEY), 10);
      return Number.isInteger(max) ? max : 0;
    } catch {
      return 0;
    }
  }
}
