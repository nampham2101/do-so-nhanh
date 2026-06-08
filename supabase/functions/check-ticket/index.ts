import { corsHeaders, corsPreflightResponse } from '../_shared/cors.ts';
import {
  getCachedResult,
  getProvinceLabel,
  loadDrawSchedule,
  loadProvinceSlugs,
  saveResult,
} from '../_shared/db.ts';
import { matchTicket } from '../_shared/matcher.ts';
import {
  isDrawingWindow,
  isProvinceScheduled,
  todayInVietnam,
} from '../_shared/schedule.ts';
import { fetchProvinceHtml } from '../_shared/scraper/minhngoc.ts';
import { isPrizesComplete, parseMinhngocHtml } from '../_shared/scraper/parser.ts';
import type { CheckTicketResponse } from '../_shared/types.ts';
import { isInvalidDateError, validateCheckTicketRequest } from '../_shared/validator.ts';

function jsonResponse(
  request: Request,
  body: CheckTicketResponse,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(request), 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return corsPreflightResponse(req);
  if (req.method !== 'POST') {
    return jsonResponse(req, { status: 'error', message: 'Method không được hỗ trợ' }, 405);
  }

  try {
    const body = await req.json();
    const [provinces, schedule] = await Promise.all([
      loadProvinceSlugs(),
      loadDrawSchedule(),
    ]);

    const validated = validateCheckTicketRequest(body, provinces);
    if (!validated.ok) {
      if (isInvalidDateError(validated.message)) {
        return jsonResponse(req, { status: 'invalid_date', message: validated.message });
      }
      return jsonResponse(req, { status: 'error', message: validated.message }, 400);
    }

    const { province, date, ticket } = validated.data;
    const provinceLabel = (await getProvinceLabel(province)) ?? province;

    if (!isProvinceScheduled(province, date, schedule)) {
      return jsonResponse(req, {
        status: 'not_scheduled',
        message: `${provinceLabel} không quay vào ngày ${date}`,
      });
    }

    let prizes = (await getCachedResult(province, date))?.prizes;

    if (!prizes) {
      const html = await fetchProvinceHtml(province);
      const parsed = parseMinhngocHtml(html, date);

      if (!parsed.complete || !parsed.prizes || !isPrizesComplete(parsed.prizes)) {
        if (date === todayInVietnam() && isDrawingWindow()) {
          return jsonResponse(req, {
            status: 'drawing',
            message: 'Đang quay số, vui lòng thử lại sau vài phút',
            retry_after_seconds: 60,
          });
        }
        return jsonResponse(req, {
          status: 'pending',
          message: 'Chưa có kết quả cho ngày này',
        });
      }

      const sourceUrl = `https://www.minhngoc.net/xo-so-mien-nam/${province}.html`;
      await saveResult(province, date, parsed.prizes, sourceUrl);
      prizes = parsed.prizes;
    }

    const win = matchTicket(prizes, ticket);
    if (win) {
      return jsonResponse(req, {
        status: 'win',
        province,
        province_label: provinceLabel,
        date,
        ticket,
        ...win,
      });
    }

    return jsonResponse(req, { status: 'lose', province, date, ticket });
  } catch (err) {
    console.error('check-ticket error', err);
    return jsonResponse(req, {
      status: 'error',
      message: 'Không lấy được kết quả từ nguồn',
    }, 500);
  }
});
