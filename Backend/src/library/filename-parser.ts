export interface ParsedMovie {
  kind: 'movie';
  title: string;
  year?: number;
}

export interface ParsedEpisode {
  kind: 'episode';
  series: string;
  season: number;
  episodes: number[];
  year?: number;
  episodeTitle?: string;
}

/** Where the episode marker is */
interface EpisodeMarker {
  season: number;
  episodes: number[];
  position: number;
  wordCount: number;
}

export type ParsedVideo = ParsedMovie | ParsedEpisode;

/** extensions recongnized as video files */
const VIDEO_EXTENSIONS = ['.mkv', '.mp4', '.webm', '.avi', '.mov', '.m4v'];

const FIRST_YEAR = 1900;
const LAST_YEAR = new Date().getFullYear() + 1;
const RELEASE_TAGS = new Set([
  // resolution
  '480p',
  '576p',
  '720p',
  '1080p',
  '1080i',
  '2160p',
  '4k',
  // source
  'bluray',
  'blu-ray',
  'bdrip',
  'brrip',
  'remux',
  'web-dl',
  'webdl',
  'webrip',
  'hdtv',
  'hdrip',
  'dvdrip',
  // video codec
  'x264',
  'x265',
  'h264',
  'h265',
  'hevc',
  'avc',
  'xvid',
  'divx',
  // audio
  'aac',
  'ac3',
  'eac3',
  'dts',
  'dd5',
  'ddp5',
  'truehd',
  'atmos',
  'flac',
  // image
  'hdr',
  'hdr10',
  '10bit',
  '8bit',
]);

/** Language and edition tags writen i ncapital to distinguish from a word/tile */
const UPPERCASE_TAGS = new Set([
  'MULTI',
  'MULTi',
  'FRENCH',
  'TRUEFRENCH',
  'VFF',
  'VFQ',
  'VF',
  'VOSTFR',
  'VO',
  'EXTENDED',
  'UNRATED',
  'REMASTERED',
  'REPACK',
  'PROPER',
]);

/** guess video file by its path. : "Films/Big.Buck.Bunny.mkv" → { kind: 'movie', title: 'Big Buck Bunny' } */
export function parseVideoPath(filePath: string): ParsedVideo {
  const fileName = getFileName(filePath);
  const words = splitWords(removeExtension(fileName));

  const marker = findEpisodeMarker(words);
  if (marker) {
    return buildEpisode(words, marker);
  }
  return { kind: 'movie', ...findTitleAndYear(keepWordsBeforeTags(words)) };
}

function getFileName(filePath: string): string {
  const parts = filePath.replaceAll('\\', '/').split('/');
  return parts[parts.length - 1];
}

function removeExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1) {
    return fileName;
  }
  const extension = fileName.slice(dotIndex).toLowerCase();
  if (!VIDEO_EXTENSIONS.includes(extension)) {
    return fileName;
  }
  return fileName.slice(0, dotIndex);
}

/** string manipulation */
function splitWords(text: string): string[] {
  return removeBrackets(text)
    .replaceAll('.', ' ')
    .replaceAll('_', ' ')
    .replaceAll('(', ' ')
    .replaceAll(')', ' ')
    .split(' ')
    .filter((word) => word !== '' && word !== '-');
}

/** The last plausible year is the release year */
function findTitleAndYear(words: string[]): { title: string; year?: number } {
  for (let i = words.length - 1; i >= 1; i--) {
    if (isYear(words[i])) {
      return { title: words.slice(0, i).join(' '), year: Number(words[i]) };
    }
  }
  return { title: words.join(' ') };
}

/** "2008" → true, "2049" → false */
function isYear(word: string): boolean {
  if (word.length !== 4) {
    return false;
  }
  const value = Number(word);
  return Number.isInteger(value) && value >= FIRST_YEAR && value <= LAST_YEAR;
}

/** "[YTS.MX] Sintel [1080p]" → " Sintel " */
function removeBrackets(text: string): string {
  let result = '';
  let insideBrackets = false;
  for (const char of text) {
    if (char === '[') {
      insideBrackets = true;
    } else if (char === ']') {
      insideBrackets = false;
    } else if (!insideBrackets) {
      result += char;
    }
  }
  return result;
}

/** ["Elephants", "Dream", "1080p", "BluRay"] → ["Elephants", "Dream"] */
function keepWordsBeforeTags(words: string[]): string[] {
  const firstTag = words.findIndex(isReleaseTag);
  if (firstTag === -1) {
    return words;
  }
  return words.slice(0, firstTag);
}

/** "1080p", "BluRay", "x264-GROUP", "FRENCH", "1920x1080" → true */
function isReleaseTag(word: string): boolean {
  // The release group is often glued to the last tag: "x264-GROUP".
  const beforeDash = word.split('-')[0];
  return (
    RELEASE_TAGS.has(word.toLowerCase()) ||
    RELEASE_TAGS.has(beforeDash.toLowerCase()) ||
    UPPERCASE_TAGS.has(word) ||
    isResolution(word)
  );
}

/** "1920x1080" → true, "1x02" → false (episode) */
function isResolution(word: string): boolean {
  const parts = word.toLowerCase().split('x');
  return (
    parts.length === 2 &&
    parts.every((part) => part.length >= 3 && Number.isInteger(Number(part)))
  );
}

/** Looks for "S01E02" or "1x02" in one word or two consecutive words. */

function findEpisodeMarker(words: string[]): EpisodeMarker | null {
  for (let i = 0; i < words.length; i++) {
    const inOneWord = readSeasonEpisode(words[i]) ?? readCrossEpisode(words[i]);
    if (inOneWord) {
      return { ...inOneWord, position: i, wordCount: 1 };
    }
    const next = words[i + 1];
    const inTwoWords = next ? readSeasonEpisode(words[i] + next) : null;
    if (inTwoWords) {
      return { ...inTwoWords, position: i, wordCount: 2 };
    }
  }
  return null;
}

/** "S01E02" → season 1, episodes [2] Manipulate nubmers to always have [1] ... */
function readSeasonEpisode(
  word: string,
): { season: number; episodes: number[] } | null {
  const text = word.toLowerCase().replaceAll('-', '');
  if (!text.startsWith('s')) {
    return null;
  }
  const [season, ...episodes] = text.slice(1).split('e');
  if (!isSmallNumber(season) || episodes.length === 0) {
    return null;
  }
  if (!episodes.every(isSmallNumber)) {
    return null;
  }
  return { season: Number(season), episodes: episodes.map(Number) };
}

/** "1x02" → season 1, episodes [2]; "1920x1080" → null (a resolution) */
function readCrossEpisode(
  word: string,
): { season: number; episodes: number[] } | null {
  const parts = word.toLowerCase().split('x');
  if (parts.length !== 2) {
    return null;
  }
  const [season, episode] = parts;
  if (season.length > 2 || !isSmallNumber(season) || !isSmallNumber(episode)) {
    return null;
  }
  return { season: Number(season), episodes: [Number(episode)] };
}

/** check if string is a small number */
function isSmallNumber(text: string): boolean {
  return /^\d{1,3}$/.test(text);
}

/** words before the marker = name, after = episode */
function buildEpisode(words: string[], marker: EpisodeMarker): ParsedEpisode {
  const before = keepWordsBeforeTags(words.slice(0, marker.position));
  const after = keepWordsBeforeTags(
    words.slice(marker.position + marker.wordCount),
  );
  const series = findTitleAndYear(before);

  return {
    kind: 'episode',
    series: series.title,
    season: marker.season,
    episodes: marker.episodes,
    year: series.year,
    episodeTitle: after.length > 0 ? after.join(' ') : undefined,
  };
}
