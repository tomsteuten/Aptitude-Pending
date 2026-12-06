// Tracked changes: the old value struck through beside the new, with a fading highlight (the offer's relabelled field).
import { ui } from '../content';

export const tracked = (before: string, after: string, fresh: boolean) =>
  `<span class="tracked${fresh ? ' fresh' : ''}"><del>${before}<span class="visually-hidden">${ui.removed}</span></del> <ins>${after}</ins></span>`;
