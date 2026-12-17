import { describe, expect, it } from 'vitest';

import { formatTypeName } from './typeName';

describe('formatTypeName', () => {
  it('대문자 스네이크를 단어마다 첫 글자만 크게', () => {
    expect(formatTypeName('DESSERT_FOX_COLLABORATOR')).toBe('Dessert Fox Collaborator');
    expect(formatTypeName('GRASS_FIELD')).toBe('Grass Field');
  });
});
