import { writable } from 'svelte/store';

export const terminalOpen = writable<boolean>(false);
export const konamiActive = writable<boolean>(false);
export const soundEnabled = writable<boolean>(false);
