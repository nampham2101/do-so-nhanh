import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type { CachedLotteryResult, PrizeNumbers } from './types.ts';

function createServiceClient() {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Missing Supabase env vars');
  return createClient(url, key);
}

export async function getCachedResult(
  provinceSlug: string,
  drawDate: string,
): Promise<CachedLotteryResult | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('lottery_results')
    .select('province_slug, draw_date, prizes, source_url, scraped_at')
    .eq('province_slug', provinceSlug)
    .eq('draw_date', drawDate)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    province_slug: data.province_slug,
    draw_date: data.draw_date,
    prizes: data.prizes as PrizeNumbers,
    source_url: data.source_url,
    scraped_at: data.scraped_at,
  };
}

export async function saveResult(
  provinceSlug: string,
  drawDate: string,
  prizes: PrizeNumbers,
  sourceUrl: string,
): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.from('lottery_results').upsert(
    {
      province_slug: provinceSlug,
      draw_date: drawDate,
      prizes,
      source_url: sourceUrl,
      scraped_at: new Date().toISOString(),
    },
    { onConflict: 'province_slug,draw_date' },
  );

  if (error) throw error;
}

export async function loadProvinceSlugs(): Promise<Set<string>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.from('provinces').select('slug');
  if (error) throw error;
  return new Set((data ?? []).map((r) => r.slug as string));
}

export async function loadDrawSchedule(): Promise<Map<string, Set<number>>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.from('draw_schedule').select('province_slug, day_of_week');
  if (error) throw error;

  const map = new Map<string, Set<number>>();
  for (const row of data ?? []) {
    const slug = row.province_slug as string;
    const dow = row.day_of_week as number;
    if (!map.has(slug)) map.set(slug, new Set());
    map.get(slug)!.add(dow);
  }
  return map;
}

export async function getProvinceLabel(slug: string): Promise<string | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('provinces')
    .select('name')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data?.name ?? null;
}
