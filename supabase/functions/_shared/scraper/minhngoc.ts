/**
 * Fetch HTML từ minhngoc.net cho tỉnh + ngày.
 * TODO: implement URL resolution theo ngày cụ thể khi integrate.
 */
export function buildProvinceUrl(minhngocSlug: string): string {
  return `https://www.minhngoc.net/xo-so-mien-nam/${minhngocSlug}.html`;
}

export async function fetchProvinceHtml(minhngocSlug: string): Promise<string> {
  const url = buildProvinceUrl(minhngocSlug);
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'do-so-nhanh/1.0 (+https://github.com/nampham2101/do-so-nhanh)',
      'Accept-Language': 'vi-VN,vi;q=0.9',
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`minhngoc fetch failed: ${response.status} ${url}`);
  }

  return response.text();
}
