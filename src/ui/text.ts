/**
 * もじの おりかえし。
 * 1ぎょう MSG_LINE_CHARS もじ、1ページ MSG_LINES ぎょう に わけます。
 */

import { MSG_LINE_CHARS, MSG_LINES } from '../game/constants';

/** ぎょうの あたまに きては いけない もじ (きんそくしょり) */
const NO_LINE_START = '、。，．・：；？！ゝゞーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ」』）］｝〕〉》”』';
/** ぎょうの おわりに きては いけない もじ */
const NO_LINE_END = '「『（［｛〔〈《“';

export function wrapText(text: string, cols: number = MSG_LINE_CHARS): string[] {
  const out: string[] = [];
  for (const rawLine of text.split('\n')) {
    if (rawLine === '') {
      out.push('');
      continue;
    }
    let line = '';
    for (let i = 0; i < rawLine.length; i++) {
      line += rawLine[i];
      if (line.length >= cols) {
        const next = rawLine[i + 1];
        // つぎの もじが 「、」などなら もう 1もじ ここに いれる
        if (next && NO_LINE_START.includes(next)) {
          line += next;
          i++;
        }
        // ぎょうまつに 「「」などが きたら 1もじ つぎへ おくる
        while (line.length > 1 && NO_LINE_END.includes(line[line.length - 1])) {
          i--;
          line = line.slice(0, -1);
        }
        out.push(line);
        line = '';
      }
    }
    if (line !== '') out.push(line);
  }
  return out;
}

/**
 * だんらくの はいれつ を ページ (ぎょうの はいれつ) に わける。
 * だんらくの きれめでは かならず ページも きれます。
 */
export function paginate(
  paragraphs: string[],
  cols: number = MSG_LINE_CHARS,
  linesPerPage: number = MSG_LINES,
): string[][] {
  const pages: string[][] = [];
  for (const p of paragraphs) {
    const lines = wrapText(p, cols);
    for (let i = 0; i < lines.length; i += linesPerPage) {
      pages.push(lines.slice(i, i + linesPerPage));
    }
  }
  return pages.length > 0 ? pages : [['']];
}
