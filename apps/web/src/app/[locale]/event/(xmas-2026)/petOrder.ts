export const nextIndex = (current: number, length: number) => (current + 1) % length;
export const prevIndex = (current: number, length: number) => (current + length - 1) % length;
