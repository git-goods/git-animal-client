import { describe, expect, it } from 'vitest';

import { nextLineQuery, parseLineParams, toLineQuery } from './lineParams';

describe('parseLineParams', () => {
  it('쿼리가 없으면 기본 크기와 기본 펫', () => {
    expect(parseLineParams({})).toEqual({ petId: null, width: 600, height: 120 });
  });

  it('쿼리 값을 그대로 읽는다', () => {
    expect(parseLineParams({ pet: '743', w: '400', h: '80' })).toEqual({ petId: '743', width: 400, height: 80 });
  });

  it('숫자가 아니거나 1 미만이면 기본값', () => {
    expect(parseLineParams({ w: 'abc', h: '0' })).toEqual({ petId: null, width: 600, height: 120 });
  });

  it('1000 을 넘으면 1000 으로 자른다', () => {
    expect(parseLineParams({ w: '5000' }).width).toBe(1000);
  });
});

describe('toLineQuery', () => {
  it('기본값은 생략한다', () => {
    expect(toLineQuery({ petId: null, width: 600, height: 120 })).toBe('type=line-type');
  });

  it('바뀐 값만 붙인다', () => {
    expect(toLineQuery({ petId: '743', width: 400, height: 120 })).toBe('type=line-type&pet=743&w=400');
  });
});

describe('pet 값 검사', () => {
  it('숫자 id 가 아니면 버린다', () => {
    expect(parseLineParams({ pet: 'abc"><img' }).petId).toBeNull();
  });
});

describe('nextLineQuery', () => {
  it('바꾸는 순간의 URL 을 읽어 다른 값을 지킨다', () => {
    expect(nextLineQuery('?type=line-type&w=400&h=80', { petId: '743' })).toBe('type=line-type&pet=743&w=400&h=80');
  });
});
