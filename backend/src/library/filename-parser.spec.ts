import { describe, expect, it } from 'vitest';
import { parseVideoPath, type ParsedVideo } from './filename-parser';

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

describe('parseVideoPath : épisodes de séries', () => {
  it.each<[string, ParsedVideo]>([
    [
      'Serie.S01E02.mkv',
      { kind: 'episode', series: 'Serie', season: 1, episodes: [2] },
    ],
    [
      'the.office.us.s02e01.mkv',
      { kind: 'episode', series: 'the office us', season: 2, episodes: [1] },
    ],
    [
      'Show.s1e2.mkv',
      { kind: 'episode', series: 'Show', season: 1, episodes: [2] },
    ],
    [
      'Show.S01.E02.mkv',
      { kind: 'episode', series: 'Show', season: 1, episodes: [2] },
    ],
    [
      'Show_S03_E10_720p.mkv',
      { kind: 'episode', series: 'Show', season: 3, episodes: [10] },
    ],
    [
      'Breaking.Bad.S01E01.Pilot.720p.HDTV.x264.mkv',
      {
        kind: 'episode',
        series: 'Breaking Bad',
        season: 1,
        episodes: [1],
        episodeTitle: 'Pilot',
      },
    ],
    [
      'Show - 1x02 - The Return.mkv',
      {
        kind: 'episode',
        series: 'Show',
        season: 1,
        episodes: [2],
        episodeTitle: 'The Return',
      },
    ],
    [
      'Doctor.Who.2005.S01E01.Rose.mkv',
      {
        kind: 'episode',
        series: 'Doctor Who',
        season: 1,
        episodes: [1],
        year: 2005,
        episodeTitle: 'Rose',
      },
    ],
  ])('%s', (path, expected) => {
    expect(parseVideoPath(path)).toEqual(expected);
  });
});

describe('parseVideoPath : épisodes doubles', () => {
  it.each<[string, ParsedVideo]>([
    [
      'Show.S01E01E02.mkv',
      { kind: 'episode', series: 'Show', season: 1, episodes: [1, 2] },
    ],
    [
      'Show.S01E01-E02.1080p.mkv',
      { kind: 'episode', series: 'Show', season: 1, episodes: [1, 2] },
    ],
  ])('%s', (path, expected) => {
    expect(parseVideoPath(path)).toEqual(expected);
  });
});

describe('parseVideoPath : faux épisodes', () => {
  it.each([
    ['Se7en.1995.mkv', 'Se7en', 1995],
    ['Spider-Man.2002.mkv', 'Spider-Man', 2002],
    ['Seven.Samurai.1954.mkv', 'Seven Samurai', 1954],
  ])('%s → %s (%s)', (path, title, year) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title, year });
  });
});

describe('parseVideoPath : guessed episode', () => {
  it.each<[string, ParsedVideo]>([
    [
      'Séries/Dark/Saison 1/03 - Le passé.mkv',
      {
        kind: 'episode',
        series: 'Dark',
        season: 1,
        episodes: [3],
        episodeTitle: 'Le passé',
      },
    ],
    [
      'Séries/Dark/Season 02/E05.mkv',
      { kind: 'episode', series: 'Dark', season: 2, episodes: [5] },
    ],
    [
      'Séries/Dark (2017)/Saison 1/Episode 7.mkv',
      { kind: 'episode', series: 'Dark', season: 1, episodes: [7], year: 2017 },
    ],
    [
      'Séries/Dark/Saison 1/S01E06.mkv',
      { kind: 'episode', series: 'Dark', season: 1, episodes: [6] },
    ],
    [
      'Séries/Dark/S01/S01E04.mkv',
      { kind: 'episode', series: 'Dark', season: 1, episodes: [4] },
    ],
    [
      'C:\\Médias\\Séries\\Dark\\Saison 1\\02.mkv',
      { kind: 'episode', series: 'Dark', season: 1, episodes: [2] },
    ],
  ])('%s', (path, expected) => {
    expect(parseVideoPath(path)).toEqual(expected);
  });
});

describe('parseVideoPath : films déduits des dossiers', () => {
  it.each([
    ['Films/Big Buck Bunny (2008)/movie.1080p.mkv', 'Big Buck Bunny', 2008],
    ['Films/Sintel (2010)/1080p.mkv', 'Sintel', 2010],
    // Un dossier « Films » n'est pas un dossier de saison.
    ['Films/1917.mkv', '1917', undefined],
  ])('%s → %s (%s)', (path, title, year) => {
    expect(parseVideoPath(path)).toEqual({ kind: 'movie', title, year });
  });
});
