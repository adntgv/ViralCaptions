import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { CaptionSegment, CaptionStyle } from './types';
import { assTimestamp } from './utils';

let ffmpeg: FFmpeg | null = null;

export async function loadFFmpeg(
  onProgress?: (progress: number) => void
): Promise<FFmpeg> {
  if (ffmpeg && ffmpeg.loaded) return ffmpeg;

  ffmpeg = new FFmpeg();

  ffmpeg.on('progress', ({ progress }) => {
    if (onProgress) onProgress(Math.round(progress * 100));
  });

  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  return ffmpeg;
}

function generateASS(
  segments: CaptionSegment[],
  style: CaptionStyle,
  width: number,
  height: number
): string {
  const alignment = style.position === 'center' ? 5 : style.position === 'top' ? 8 : 2;
  const marginV = style.position === 'center' ? 0 : 40;

  const primaryColor = cssColorToASS(style.color);
  const outlineColor = style.strokeColor ? cssColorToASS(style.strokeColor) : '&H00000000';
  const bgColor = style.backgroundColor !== 'transparent'
    ? cssColorToASSWithAlpha(style.backgroundColor, style.backgroundOpacity)
    : '&H00000000';
  const outline = style.strokeWidth || 0;
  const shadow = style.textShadow !== 'none' ? 2 : 0;
  const bold = style.fontWeight >= 700 ? -1 : 0;

  const fontName = style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();

  let ass = `[Script Info]
Title: ViralCaptions
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${style.fontSize},${primaryColor},${primaryColor},${outlineColor},${bgColor},${bold},0,0,0,100,100,0,0,${style.backgroundOpacity > 0 ? 3 : 1},${outline},${shadow},${alignment},20,20,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  for (const seg of segments) {
    const text = seg.text.replace(/\n/g, '\\N');
    ass += `Dialogue: 0,${assTimestamp(seg.start)},${assTimestamp(seg.end)},Default,,0,0,0,,${text}\n`;
  }

  return ass;
}

function cssColorToASS(color: string): string {
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const r = hex.slice(0, 2);
    const g = hex.slice(2, 4);
    const b = hex.slice(4, 6);
    return `&H00${b}${g}${r}`;
  }
  return '&H00FFFFFF';
}

function cssColorToASSWithAlpha(color: string, opacity: number): string {
  const alpha = Math.round((1 - opacity) * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const r = hex.slice(0, 2);
    const g = hex.slice(2, 4);
    const b = hex.slice(4, 6);
    return `&H${alpha}${b}${g}${r}`;
  }
  return `&H${alpha}000000`;
}

export async function exportVideo(
  videoFile: File,
  segments: CaptionSegment[],
  style: CaptionStyle,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const ff = await loadFFmpeg(onProgress);

  // Write input video
  await ff.writeFile('input.mp4', await fetchFile(videoFile));

  // Get video dimensions (assume 1080x1920 for vertical, fallback)
  const width = 1080;
  const height = 1920;

  // Generate and write ASS subtitle file
  const assContent = generateASS(segments, style, width, height);
  const encoder = new TextEncoder();
  await ff.writeFile('subtitles.ass', encoder.encode(assContent));

  // Burn subtitles into video
  await ff.exec([
    '-i', 'input.mp4',
    '-vf', `ass=subtitles.ass`,
    '-c:a', 'copy',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '23',
    'output.mp4',
  ]);

  const data = await ff.readFile('output.mp4');

  // Cleanup
  await ff.deleteFile('input.mp4');
  await ff.deleteFile('subtitles.ass');
  await ff.deleteFile('output.mp4');

  // data can be Uint8Array or string; cast to handle TS strict buffer types
  const blobParts: BlobPart[] = typeof data === 'string'
    ? [data]
    : [data as unknown as BlobPart];

  return new Blob(blobParts, { type: 'video/mp4' });
}
