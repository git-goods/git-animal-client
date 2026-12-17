// 서버(User.mergePersonaV2)와 같은 계산: 재료마다 레벨의 절반, 최소 1
export const getMergeGain = (materials: { level: string }[]) =>
  materials.reduce((sum, p) => sum + Math.max(Math.floor(Number(p.level) / 2), 1), 0);
