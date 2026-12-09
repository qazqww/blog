import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PostError } from '../src/common/error.js';
import { parsePost } from '../src/generator/parser.js';

test('제목, 날짜, 카테고리, 소분류만 있는 글을 읽는다', () => {
  const source = {
    filePath: 'example.md',
    content:
      "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: game\nsubcategory: pc\n---\n본문",
  };
  const post = parsePost(source);
  assert.equal(post.title, '예시');
  assert.equal(post.date, '2026-01-02');
  assert.equal(post.category, 'game');
  assert.equal(post.subcategory, 'pc');
  assert.deepEqual(post.tags, []);
  assert.equal(post.description, '본문');
  assert.equal(post.body, '본문');
});

test('제목이 없거나 비어있을 경우 에러', () => {
  const noTitle = {
    filePath: 'example.md',
    content: "---\ndate: '2026-01-02'\n---\n본문",
  };
  const emptyTitle = {
    filePath: 'example.md',
    content: "---\ntitle: ' '\ndate: '2026-01-02'\n---\n본문",
  };
  assert.throws(() => parsePost(noTitle), {
    message: `Missing title in front matter of post: ${noTitle.filePath}`,
  });
  assert.throws(() => parsePost(emptyTitle), {
    message: `Missing title in front matter of post: ${emptyTitle.filePath}`,
  });
});

test('설명과 태그에서 처음과 끝의 공백을 자르며 태그의 대문자는 소문자로 처리한다', () => {
  const source = {
    filePath: 'example.md',
    content: `---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev
subcategory: java
tags: ['Java', 'java', '   javascript ', 'JavaScript']
description: '  이것은 설명입니다   '
---\n본문`,
  };
  const post = parsePost(source);
  assert.deepEqual(post.tags, ['java', 'javascript']);
  assert.equal(post.description, '이것은 설명입니다');
});

test('날짜의 형식이 틀리거나 존재하지 않는 날짜인 경우 에러', () => {
  const wrongDateFormat = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-1-2'\n---\n본문",
  };
  const wrongDateType = {
    filePath: 'example.md',
    content: '---\ntitle: 예시\ndate: 2026-01-02\n---\n본문',
  };
  const invalidDate = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-02-30'\n---\n본문",
  };
  assert.throws(() => parsePost(wrongDateFormat), {
    message: `Invalid date in front matter of post: ${wrongDateFormat.filePath}`,
  });
  assert.throws(() => parsePost(wrongDateType), {
    message: `Invalid date in front matter of post: ${wrongDateType.filePath}`,
  });
  assert.throws(() => parsePost(invalidDate), {
    message: `Invalid date in front matter of post: ${invalidDate.filePath}`,
  });
});

test('설명이 string이 아닐 경우 에러', () => {
  const source = {
    filePath: 'example.md',
    content:
      "---\ntitle: 예시\ndate: '2026-01-02'\ndescription: 123\n---\n본문",
  };
  assert.throws(() => parsePost(source), {
    message: `Invalid description in front matter of post: ${source.filePath}`,
  });
});

test('제목이나 날짜가 잘못될 시 PostError가 발생한다', () => {
  const titleErrorSource = {
    filePath: 'example.md',
    content: "---\ntitle: ''\ndate: '2026-01-02'\ndescription: 123\n---\n본문",
  };
  const dateErrorSource = {
    filePath: 'example.md',
    content: '---\ntitle: 예시\ndate: 2026-01-02\ndescription: 123\n---\n본문',
  };

  assert.throws(() => parsePost(titleErrorSource), PostError);
  assert.throws(() => parsePost(dateErrorSource), PostError);
});

test('카테고리가 없거나 정해진 값이 아니면 에러', () => {
  const noCategory = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-01-02'\n---\n본문",
  };
  const unknownCategory = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: music\n---\n본문",
  };
  const wrongCase = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: Dev\n---\n본문",
  };
  for (const source of [noCategory, unknownCategory, wrongCase]) {
    assert.throws(() => parsePost(source), {
      message: `Missing or invalid category in front matter of post: ${source.filePath}`,
    });
  }
});

test('소분류가 없거나 대분류에 속하지 않으면 에러', () => {
  const noSubcategory = {
    filePath: 'example.md',
    content: "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\n---\n본문",
  };
  const otherCategory = {
    filePath: 'example.md',
    content:
      "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\nsubcategory: pc\n---\n본문",
  };
  for (const source of [noSubcategory, otherCategory]) {
    assert.throws(() => parsePost(source), {
      message: `Missing or invalid subcategory in front matter of post: ${source.filePath}`,
    });
  }
});

test('한글 태그를 허용하고 자모로 분리된 입력도 같은 태그로 합친다', () => {
  const decomposed = '스레드'.normalize('NFD');
  const source = {
    filePath: 'example.md',
    content: `---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\nsubcategory: java
tags: ['스레드', '${decomposed}', '멀티-스레드', 'java8']\n---\n본문`,
  };
  assert.deepEqual(parsePost(source).tags, ['스레드', '멀티-스레드', 'java8']);
});

test('공백이나 허용하지 않는 문자가 든 태그는 에러', () => {
  for (const tag of ['멀티 스레드', 'ㅅㄹㄷ', 'c++', '-자바']) {
    const source = {
      filePath: 'example.md',
      content: `---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\nsubcategory: java\ntags: ['${tag}']\n---\n본문`,
    };
    assert.throws(() => parsePost(source), {
      message: `Missing or invalid tags in front matter of post: ${source.filePath}`,
    });
  }
});

test('tags 값이 비어 있으면 빈 배열로 읽는다', () => {
  const source = {
    filePath: 'example.md',
    content:
      "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\nsubcategory: java\ntags:\n---\n본문",
  };
  assert.deepEqual(parsePost(source).tags, []);
});

test('tags가 배열이 아니면 에러', () => {
  const source = {
    filePath: 'example.md',
    content:
      "---\ntitle: 예시\ndate: '2026-01-02'\ncategory: dev\nsubcategory: java\ntags: java\n---\n본문",
  };
  assert.throws(() => parsePost(source), {
    message: `Missing or invalid tags in front matter of post: ${source.filePath}`,
  });
});
