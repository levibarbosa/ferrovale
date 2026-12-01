/** Atalho para elementos da interface por id (a marcação é montada por ui/layout.ts). */
export const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
