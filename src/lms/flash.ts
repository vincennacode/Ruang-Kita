/** One-shot message carried across a navigation (e.g. "Tugas aktif" after create -> edit). */
let pending = '';
export const setFlash = (msg: string) => { pending = msg; };
export const takeFlash = () => { const m = pending; pending = ''; return m; };
