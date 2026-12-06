// Phrases every stage uses that depend on the player's own answers. Everything the player typed is escaped here.
import { methods, preference, relationships, people, type PersonId } from '../content';
import { methodIndex, type State } from '../state';
import { escape } from '../ui';

/** The player's emergency contact's first name, escaped. */
export const contact = (s: State) => escape(s.contactName);
/** The player's first name, escaped. */
export const first = (s: State) => escape(s.name);
/** "Alex, brother or sister" (Other: the name alone). */
export const contactLabel = (s: State) => s.rel < 0 || s.rel === relationships.length - 1 ? contact(s) : `${contact(s)}, ${relationships[s.rel].toLowerCase()}`;
/** Item 02's answer, as it reads on the page: "in writing (your preference, Item 02)". */
export const method = (s: State) => `${methods[methodIndex(s)]} ${preference}`;
export const nameOf = (id: PersonId) => people[id].name;
