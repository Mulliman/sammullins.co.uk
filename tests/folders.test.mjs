// Content folders: files can be tidied into folders without changing their URLs, two files can't share a
// URL, and moving a file is not a change to its page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROOT } from './helpers.mjs';
import { anyFolder, bracketedFolder, idsFrom } from '../src/lib/folders.ts';
import { datesFromLog } from '../src/lib/git.ts';
import { articlePath } from '../scripts/article-path.mjs';

const base = pathToFileURL(`${ROOT}/src/content/articles/`);

test('articles: every folder is left out of the URL', () => {
  assert.equal(anyFolder('my-post.md'), 'my-post');
  assert.equal(anyFolder('aidvent-2026/my-post.md'), 'my-post');
  assert.equal(anyFolder('a/b/my-post.md'), 'my-post');
  assert.equal(anyFolder('my-post/index.md'), 'my-post');
});

test('pages: folders are in the URL unless they are in brackets', () => {
  assert.equal(bracketedFolder('cv.md'), 'cv');
  assert.equal(bracketedFolder('party-games/spoof.md'), 'party-games/spoof');
  assert.equal(bracketedFolder('party-games/index.md'), 'party-games');
  assert.equal(bracketedFolder('(landing)/offer.md'), 'offer');
  assert.equal(bracketedFolder('software/(old)/thing.md'), 'software/thing');
});

test('two files with the same URL stop the build, naming both', () => {
  const id = idsFrom(anyFolder, () => true);
  id({ entry: 'one/post.md', base });
  assert.throws(() => id({ entry: 'two/post.md', base }), /one\/post\.md and two\/post\.md/);
});

test('re-reading a file, or moving it while the dev server runs, is not a clash', () => {
  const id = idsFrom(anyFolder, () => false);
  assert.equal(id({ entry: 'one/post.md', base }), 'post');
  assert.equal(id({ entry: 'one/post.md', base }), 'post');
  assert.equal(id({ entry: 'two/post.md', base }), 'post');
});

test('a file with only a bracketed folder for a name is refused', () => {
  assert.throws(() => idsFrom(bracketedFolder)({ entry: '(landing)/index.md', base }), /no name left/);
});

test('last changed: a move between folders is skipped, an edit or a new name counts', () => {
  const log = [
    '@@2026-12-24T10:00:00Z',
    '',
    'R097\ta/moved.md\tb/moved.md',
    'R090\ta/old-name.md\ta/new-name.md',
    '@@2026-12-20T10:00:00Z',
    '',
    'M\ta/moved.md',
    '@@2026-12-01T10:00:00Z',
    '',
    'A\ta/moved.md',
    'A\ta/old-name.md',
  ].join('\n');
  const dates = datesFromLog(log);
  assert.equal(dates.get('b/moved.md')?.toISOString(), '2026-12-20T10:00:00.000Z');
  assert.equal(dates.get('a/new-name.md')?.toISOString(), '2026-12-24T10:00:00.000Z');
});

test('scripts find an article by slug in any folder', () => {
  const found = articlePath(ROOT, 'constraints-stop-slop');
  assert.ok(found && existsSync(found));
  assert.equal(articlePath(ROOT, 'no-such-article'), undefined);
});
