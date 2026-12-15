import { describe, expect, it } from 'vitest';
import { parseVideoPath } from './filename-parser';

describe('parseVideoPath : année films', () => {
  it.each([
    ['Big.Buck.Bunny.2008.mkv', 'Big Buck Bunny', 2008],
    ['Sintel (2010).mkv', 'Sintel', 2010],
    ['Tears_of_Steel_2012.mp4', 'Tears of Steel', 2012],
    ['Cosmos Laundromat - 2015.webm', 'Cosmos Laundromat', 2015],
    ['Big.Buck.Bunny.2008.1080p.BluRay.x264.mkv', 'Big Buck Bunny', 2008],
  ])('%s → %s (%s)', (path, title, year) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title, year });
  });
});

describe('parseVideoPath : titre films', () => {
  it.each([
    ['Elephants Dream.avi', 'Elephants Dream'],
    ['Big.Buck.Bunny.mkv', 'Big Buck Bunny'],
    ['Tears_of_Steel.mp4', 'Tears of Steel'],
    ['Spring - Blender Open Movie.webm', 'Spring Blender Open Movie'],
    ['Films/Sintel.mkv', 'Sintel'],
    ['C:\\Films\\Sintel.mkv', 'Sintel'],
  ])('%s → %s', (path, title) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title });
  });
});

describe('parseVideoPath : années trap', () => {
  it.each([
    ['1917.mkv', '1917', undefined],
    ['1917 (2019).mkv', '1917', 2019],
    ['2001.A.Space.Odyssey.1968.mkv', '2001 A Space Odyssey', 1968],
    ['Blade Runner 2049.mkv', 'Blade Runner 2049', undefined],
    ['Blade.Runner.2049.2017.mkv', 'Blade Runner 2049', 2017],
    [
      'Agent.327.Operation.Barbershop.2017.mkv',
      'Agent 327 Operation Barbershop',
      2017,
    ],
  ])('%s → %s (%s)', (path, title, year) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title, year });
  });
});

describe('parseVideoPath : tags de release', () => {
  it.each([
    ['Elephants.Dream.1080p.BluRay.x264.mkv', 'Elephants Dream', undefined],
    ['[YTS.MX] Sintel (2010) [1080p].mkv', 'Sintel', 2010],
    ['Charade 1963 TRUEFRENCH DVDRip XviD.avi', 'Charade', 1963],
    ['Blade.Runner.2049.2160p.HDR.x265.mkv', 'Blade Runner 2049', undefined],
    ['Cosmos.Laundromat.DDP5.1.Atmos.mkv', 'Cosmos Laundromat', undefined],
    ['Caminandes.1920x1080.mp4', 'Caminandes', undefined],
    [
      'The.French.Connection.FRENCH.720p.mkv',
      'The French Connection',
      undefined,
    ],
    ['The.French.Connection.1971.FRENCH.mkv', 'The French Connection', 1971],
    [
      'Spider-Man.Into.the.Spider-Verse.x264-GROUP.mkv',
      'Spider-Man Into the Spider-Verse',
      undefined,
    ],
  ])('%s → %s (%s)', (path, title, year) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title, year });
  });
});
