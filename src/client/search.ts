import { formatDate, getTagPath } from '../shared/post-format.js';
import type { SearchEntry } from '../shared/search.js';
import { filterSearchEntries } from './filter.js';

const siteRoot = new URL('../../', import.meta.url);

const query = new URLSearchParams(location.search).get('query') ?? '';

const searchStatus = document.querySelector('#search-status');
const searchInput = document.querySelector('#search-input');
const searchResults = document.querySelector('#search-results');

if (searchInput instanceof HTMLInputElement) {
  searchInput.value = query;
}

try {
  if (
    !(searchStatus instanceof HTMLElement) ||
    !(searchResults instanceof HTMLUListElement)
  ) {
    throw new Error('HTML 요소 탐색 에러');
  }
  if (query.trim() === '') {
    searchStatus.textContent = '검색어를 입력하세요.';
  } else {
    const searchEntries = await loadSearchEntries();
    const searchedEntries = filterSearchEntries(searchEntries, query);
    const shownQuery = `‘${query.trim()}’`;
    searchStatus.textContent =
      searchedEntries.length === 0
        ? `${shownQuery}에 대한 검색 결과가 없습니다.`
        : `${shownQuery} 검색 결과 ${searchedEntries.length}개`;
    renderSearchResults(searchResults, searchedEntries);
  }
} catch (err) {
  console.error('검색 데이터 로딩 중 에러 발생 => ', err);
  if (searchStatus !== null) {
    searchStatus.textContent = '검색 데이터를 불러오지 못했습니다.';
  }
}

async function loadSearchEntries(): Promise<SearchEntry[]> {
  const response = await fetch(new URL('search-index.json', siteRoot));
  if (!response.ok) {
    throw new Error('Search Entry Error.');
  }

  const data: unknown = await response.json();
  if (!isSearchEntryArray(data)) {
    throw new Error('Response data is not SearchEntry Array type.');
  }

  return data;
}

function renderSearchResults(ul: HTMLUListElement, entries: SearchEntry[]) {
  ul.replaceChildren();
  ul.hidden = entries.length === 0;

  for (const entry of entries) {
    const li = document.createElement('li');
    li.className = 'post-item';

    const a = document.createElement('a');
    a.className = 'post-item-title';
    a.href = new URL(entry.url, siteRoot).href;
    a.textContent = entry.title;
    li.appendChild(a);

    if (entry.description !== '') {
      const desc = document.createElement('p');
      desc.className = 'post-item-desc';
      desc.textContent = entry.description;
      li.appendChild(desc);
    }

    const meta = document.createElement('div');
    meta.className = 'post-meta';
    const time = document.createElement('time');
    time.textContent = formatDate(entry.date);
    time.dateTime = entry.date;
    meta.appendChild(time);
    if (entry.tags.length > 0) {
      meta.appendChild(createTagLinks(entry.tags));
    }
    li.appendChild(meta);

    ul.appendChild(li);
  }
}

// post-list.ts renderTagLinks와 같은 구조
function createTagLinks(tags: string[]): HTMLUListElement {
  const ul = document.createElement('ul');
  ul.className = 'tag-links';
  for (const tag of tags) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = new URL(getTagPath(tag), siteRoot).href;
    a.textContent = `#${tag}`;
    li.appendChild(a);
    ul.appendChild(li);
  }
  return ul;
}

function isSearchEntryArray(value: unknown): value is SearchEntry[] {
  // post Url 형식이 바뀌면 추가로 수정해야 할 부분
  const pattern = /^posts\/[a-z0-9]+(?:-[a-z0-9]+)*\/index\.html$/;
  if (!Array.isArray(value)) {
    return false;
  }
  for (const val of value) {
    if (
      typeof val !== 'object' ||
      val === null ||
      !('title' in val) ||
      typeof val.title !== 'string' ||
      !('date' in val) ||
      typeof val.date !== 'string' ||
      !('url' in val) ||
      typeof val.url !== 'string' ||
      !('tags' in val) ||
      !Array.isArray(val.tags) ||
      !val.tags.every((tag: unknown) => typeof tag === 'string') ||
      !pattern.test(val.url) ||
      !('description' in val) ||
      typeof val.description !== 'string'
    ) {
      return false;
    }
  }

  return true;
}
