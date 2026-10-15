import { describe, expect, it } from 'vitest';
import type { YearbookPage } from './yearbook-data';
import {
  addPage,
  duplicatePage,
  movePage,
  removePage,
  updatePage,
  parsePageItems,
  addPagePhoto,
  updatePagePhoto,
  removePagePhoto,
  movePagePhoto,
} from './page-editor';

const photo = { src: '/api/yearbooks/book-1/assets/photo.jpg', alt: 'Kelas XII', caption: 'Hari terakhir' };
const makePage = (number: number, title = `Halaman ${number}`): YearbookPage => ({
  number, kind: 'gallery', layout: 'photo-grid', title, kicker: 'Kenangan',
  items: ['Satu'], photos: [{ ...photo }],
});

describe('yearbook page editing', () => {
  it('adds a usable page and keeps zero-based reader indexes', () => {
    const original = [makePage(0), makePage(1)];
    const result = addPage(original);
    expect(result.map((page) => page.number)).toEqual([0, 1, 2]);
    expect(result[2]).toMatchObject({ kind: 'gallery', layout: 'photo-grid', title: 'Halaman 3' });
    expect(original.map((page) => page.number)).toEqual([0, 1]);
  });

  it('creates front/back covers for an empty draft and inserts new content before the back cover', () => {
    const covers = addPage([]);
    expect(covers.map((page) => [page.number, page.kind, page.layout])).toEqual([
      [0, 'front-cover', 'cover'], [1, 'back-cover', 'cover'],
    ]);
    const result = addPage(covers);
    expect(result.map((page) => [page.number, page.kind])).toEqual([[0, 'front-cover'], [1, 'gallery'], [2, 'back-cover']]);
    expect(movePage(result, 1, -1)).toEqual(result);
    expect(movePage(result, 1, 1)).toEqual(result);
    expect(removePage(result, 0)).toEqual(result);
    expect(duplicatePage(result, 2)).toEqual(result);
  });

  it('updates all editable fields without changing the source or allowing broken numbering', () => {
    const original = [makePage(0)];
    const result = updatePage(original, 0, {
      title: 'Kelas XII', kind: 'class', layout: 'portrait-grid', kicker: 'Angkatan',
      body: 'Cerita kelas', quote: 'Sampai jumpa', items: ['Rani', 'Budi'], accent: '#FD5392',
    });
    expect(result[0]).toMatchObject({
      number: 0, title: 'Kelas XII', kind: 'class', layout: 'portrait-grid', kicker: 'Angkatan',
      body: 'Cerita kelas', quote: 'Sampai jumpa', items: ['Rani', 'Budi'], accent: '#FD5392',
    });
    expect(original[0].title).toBe('Halaman 0');
    expect(result[0].photos).toEqual(original[0].photos);
  });

  it('duplicates adjacent to the selection with independent photo and item arrays', () => {
    const original = [makePage(0, 'Kelas'), makePage(1, 'Penutup')];
    const result = duplicatePage(original, 0);
    expect(result.map((page) => page.title)).toEqual(['Kelas', 'Kelas (salinan)', 'Penutup']);
    expect(result.map((page) => page.number)).toEqual([0, 1, 2]);
    result[1].photos![0].alt = 'Diubah';
    result[1].items!.push('Dua');
    expect(original[0].photos![0].alt).toBe('Kelas XII');
    expect(original[0].items).toEqual(['Satu']);
  });

  it('moves pages in both directions and keeps consecutive numbering after deletion', () => {
    const original = [makePage(0, 'A'), makePage(1, 'B'), makePage(2, 'C')];
    const moved = movePage(original, 0, 1);
    expect(moved.map((page) => page.title)).toEqual(['B', 'A', 'C']);
    expect(movePage(moved, 1, -1)).toEqual(original);
    const removed = removePage(moved, 1);
    expect(removed.map((page) => [page.number, page.title])).toEqual([[0, 'B'], [1, 'C']]);
    expect(original).toHaveLength(3);
    expect(removePage([makePage(1)], 0)).toEqual([]);
  });

  it('ignores invalid indexes and out-of-bounds moves', () => {
    const pages = [makePage(0)];
    expect(movePage(pages, 0, -1)).toEqual(pages);
    expect(movePage(pages, 0, 1)).toEqual(pages);
    expect(duplicatePage(pages, -1)).toEqual(pages);
    expect(removePage(pages, 5)).toEqual(pages);
    expect(updatePage(pages, 2, { title: 'Tidak ada' })).toEqual(pages);
  });

  it('caps additions and duplications at 300 pages', () => {
    const pages = Array.from({ length: 300 }, (_, i) => makePage(i + 1));
    expect(addPage(pages)).toHaveLength(300);
    expect(duplicatePage(pages, 0)).toHaveLength(300);
  });

  it('parses newline lists, trims edges, and removes empty rows', () => {
    expect(parsePageItems(' Rani\r\n\n Budi \n  \nRani')).toEqual(['Rani', 'Budi', 'Rani']);
    expect(parsePageItems('  ')).toEqual([]);
  });
});

describe('yearbook page photos', () => {
  it('adds uploaded photos up to twelve without mutating the page', () => {
    const page = makePage(1);
    const added = addPagePhoto(page, { src: '/api/yearbooks/book-1/assets/second.webp', alt: '' });
    expect(added.photos).toHaveLength(2);
    expect(page.photos).toHaveLength(1);
    const full = { ...page, photos: Array.from({ length: 12 }, () => ({ ...photo })) };
    expect(addPagePhoto(full, photo).photos).toHaveLength(12);
    expect(addPagePhoto({ ...page, photos: undefined }, photo).photos).toEqual([photo]);
  });

  it('edits alt/caption, reorders and removes a photo immutably', () => {
    const page = addPagePhoto(makePage(1), { src: '/api/yearbooks/book-1/assets/second.webp', alt: 'Upacara' });
    const edited = updatePagePhoto(page, 1, { alt: 'Upacara bendera', caption: 'Senin pagi' });
    expect(edited.photos![1]).toMatchObject({ alt: 'Upacara bendera', caption: 'Senin pagi' });
    expect(page.photos![1].alt).toBe('Upacara');
    const moved = movePagePhoto(edited, 1, -1);
    expect(moved.photos![0].alt).toBe('Upacara bendera');
    expect(movePagePhoto(moved, 0, 1)).toEqual(edited);
    expect(movePagePhoto(moved, 0, -1)).toEqual(moved);
    expect(removePagePhoto(moved, 0).photos).toEqual([photo]);
    expect(removePagePhoto(makePage(1), 0).photos).toEqual([]);
    expect(updatePagePhoto(page, 8, { alt: 'Invalid' })).toEqual(page);
  });
});
