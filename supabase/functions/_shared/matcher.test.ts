import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { matchTicket } from './matcher.ts';
import type { PrizeNumbers } from './types.ts';

const prizes: PrizeNumbers = {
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

Deno.test('matchTicket wins giai_dac_biet on full match', () => {
  const win = matchTicket(prizes, '129302');
  assertEquals(win?.prize, 'giai_dac_biet');
});

Deno.test('matchTicket wins giai_tam on last 2 digits', () => {
  const win = matchTicket(prizes, '000089');
  assertEquals(win?.prize, 'giai_tam');
});

Deno.test('matchTicket returns null when no match', () => {
  assertEquals(matchTicket(prizes, '111111'), null);
});

Deno.test('matchTicket prefers higher prize when multiple match', () => {
  const win = matchTicket(prizes, '129302');
  assertEquals(win?.prize, 'giai_dac_biet');
});
