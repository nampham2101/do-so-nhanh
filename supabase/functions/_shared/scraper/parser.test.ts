import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { isPrizesComplete, parseMinhngocHtml } from './parser.ts';
import type { PrizeNumbers } from '../types.ts';

const sampleComplete: PrizeNumbers = {
  giai_tam: ['89'],
  giai_bay: ['390'],
  giai_sau: ['2767', '3926', '1209'],
  giai_nam: ['2844'],
  giai_tu: ['64066', '07603', '51825', '00576', '78777', '29371', '27422'],
  giai_ba: ['62494', '17948'],
  giai_nhi: ['93762'],
  giai_nhat: ['77615'],
  giai_dac_biet: ['129302'],
};

Deno.test('isPrizesComplete returns true for full result', () => {
  assertEquals(isPrizesComplete(sampleComplete), true);
});

Deno.test('isPrizesComplete returns false when a prize is empty', () => {
  assertEquals(isPrizesComplete({ ...sampleComplete, giai_tam: [] }), false);
});

Deno.test('parseMinhngocHtml stub returns incomplete until implemented', () => {
  const result = parseMinhngocHtml('<html></html>', '2026-06-06');
  assertEquals(result.complete, false);
});

// TODO: uncomment when fixtures are added
// const html = await Deno.readTextFile(new URL('./__fixtures__/tp-hcm-2026-06-06.html', import.meta.url));
// Deno.test('parseMinhngocHtml parses tp-hcm fixture', () => { ... });
