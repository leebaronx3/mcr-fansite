import type { EraId } from '../content';

export interface Palette {
  bg: string;
  ink: string;
  accent: string;
  deep: string;
  onDeep: string;
  /** Readable on `accent`, which fills the screen between two eras. */
  onAccent: string;
  /** Progress at which the portal reaches the header. */
  portalAt: number;
}

export const palettes: Record<EraId, Palette> = {
  bullets: { bg: '#2b3a63', ink: '#ece7d8', accent: '#f6bd35', deep: '#0f1630', onDeep: '#ece7d8', onAccent: '#0f1630', portalAt: 0.75 },
  revenge: { bg: '#b01226', ink: '#ffeadb', accent: '#ffd3b8', deep: '#2b030a', onDeep: '#ffeadb', onAccent: '#2b030a', portalAt: 0.65 },
  parade: { bg: '#d4d5d2', ink: '#000000', accent: '#a30d20', deep: '#000000', onDeep: '#f1f1ee', onAccent: '#f1f1ee', portalAt: 0.74 },
  killjoys: { bg: '#ffd02e', ink: '#17204a', accent: '#d4004f', deep: '#17204a', onDeep: '#ffe58a', onAccent: '#ffffff', portalAt: 0.62 },
  decay: { bg: '#6f8a57', ink: '#f4f0da', accent: '#dcea78', deep: '#16210f', onDeep: '#f4f0da', onAccent: '#16210f', portalAt: 0.86 },
};
