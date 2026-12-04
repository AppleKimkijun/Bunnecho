import { getDefaultExhibitionDate, getExhibitionDate, isExhibitionDate } from "@/lib/exhibition-dates";
import type { SharedFaceCutout } from "@/lib/shared-face-store";

export const maxDuration = 60;

const namespace = process.env.NODE_ENV === "development" ? "bunnecho:exhibition:local" : "bunnecho:exhibition";
const key = `${namespace}:photos`;
const selection = `${namespace}:selected-date`;
const archive = `${namespace}:archived-photos`;
const channel = `${namespace}:updates`;
const maxBytes = 2_000_000;
const headers = { "Cache-Control": "private, no-store" };

const hideCutout = `
local photoId, cutoutId = ARGV[1], ARGV[2]
local entries, remaining, removed, sharedAt = {}, {}, false, nil

for _, entry in ipairs(redis.call('XRANGE', KEYS[1], '-', '+')) do
  local photo = cjson.decode(entry[2][2])
  local storedId = photo.photoId or entry[1]
  if storedId == photoId then
    table.insert(entries, entry)
    sharedAt = photo.sharedAt or tonumber(string.match(entry[1], "^%d+"))
    remaining = {}
    for _, cutout in ipairs(photo.cutouts or photo) do
      local indices, seen = {}, {}
      for _, index in ipairs(cutout.frameIndices) do
        if not seen[index] then
          table.insert(indices, index)
          seen[index] = true
        end
      end
      table.sort(indices)
      if cutoutId == '' or tostring(table.concat(indices, '+')) == cutoutId then
        removed = true
      else
        table.insert(remaining, cutout)
      end
    end
  end
end

if not removed then return 0 end
local photo = cjson.encode({photoId = photoId, cutouts = remaining, sharedAt = sharedAt})
-- Preserve the full payload under its original stream ID, which contains the share timestamp.
for _, entry in ipairs(entries) do
  redis.call('HSETNX', KEYS[2], entry[1], entry[2][2])
end
local id = redis.call('XADD', KEYS[1], '*', 'photo', photo)
for _, entry in ipairs(entries) do
  redis.call('XDEL', KEYS[1], entry[1])
end
redis.call('PUBLISH', ARGV[3], id)
return 1
`;

function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers });
}

async function run(request: Request, action: "read" | "publish" | "delete" | "select") {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    return json({ error: "전시 공유가 설정되지 않았습니다." }, 503);
  }

  const params = new URL(request.url).searchParams;
  if (action === "read" && params.get("live") === "1") {
    try {
      const subscription = await fetch(new URL(`/subscribe/${channel}`, url), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "text/event-stream" },
        cache: "no-store",
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(50_000)]),
      });
      if (!subscription.ok || !subscription.body) throw new Error(`Redis subscription HTTP ${subscription.status}`);
      return new Response(subscription.body, {
        headers: { ...headers, "Content-Type": "text/event-stream" },
      });
    } catch (error) {
      if (!request.signal.aborted) console.error("Exhibition subscription failed", error);
      return json({ error: "전시 공유에 연결할 수 없습니다." }, 502);
    }
  }

  const after = params.get("after") ?? "0-0";
  if (!/^\d{1,16}-\d{1,16}$/.test(after)) {
    return json({ error: "잘못된 조회 위치입니다." }, 400);
  }
  let command: unknown[] = ["XRANGE", key, `(${after}`, "+", "COUNT", 1];
  if (action === "delete") {
    const id = params.get("id") ?? "";
    const match = /^([\w-]{1,80})(?::(-?\d{1,16}(?:\+-?\d{1,16}){0,7}))?$/.exec(id);
    if (!match) return json({ error: "잘못된 컷아웃 ID입니다." }, 400);
    command = ["EVAL", hideCutout, 2, key, archive, match[1], match[2] ?? "", channel];
  }
  if (action === "read" && params.get("selection") === "1") {
    command = ["GET", selection];
  }
  if (action === "select") {
    const date = params.get("date");
    if (!isExhibitionDate(date)) return json({ error: "전시 날짜를 확인해 주세요." }, 400);
    command = [
      "EVAL",
      "redis.call('SET', KEYS[1], ARGV[1]); redis.call('PUBLISH', ARGV[2], 'date'); return ARGV[1]",
      1, selection, date, channel,
    ];
  }
  if (action === "publish") {
    const reader = request.body?.getReader();
    if (!reader) return json({ error: "공유 이미지가 없습니다." }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return json({ error: "공유 이미지가 너무 큽니다." }, 413);
      }
      chunks.push(value);
    }
    let payload: { photoId?: string; cutouts?: SharedFaceCutout[] } | null;
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return json({ error: "공유 이미지 형식이 올바르지 않습니다." }, 400);
    }
    const { photoId, cutouts } = payload ?? {};
    if (typeof photoId !== "string" || !/^[\w-]{1,80}$/.test(photoId) ||
      !Array.isArray(cutouts) || cutouts.length < 1 || cutouts.length > 8 ||
      !cutouts.every((item) => item && typeof item.dataUrl === "string" &&
        /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(item.dataUrl) &&
        Array.isArray(item.frameIndices) && item.frameIndices.length > 0 && item.frameIndices.length <= 8 &&
        item.frameIndices.every(Number.isInteger))) {
      return json({ error: "공유 이미지 형식이 올바르지 않습니다." }, 400);
    }
    command = [
      "EVAL",
      "local id = redis.call('XADD', KEYS[1], '*', 'photo', ARGV[1]); redis.call('PERSIST', KEYS[1]); redis.call('PUBLISH', ARGV[2], id); return id",
      1, key, JSON.stringify({ photoId, cutouts, sharedAt: Date.now() }), channel,
    ];
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Redis HTTP ${response.status}`);
    const { result, error } = await response.json();
    if (error) throw new Error("Redis command failed");
    if (action === "select" || params.get("selection") === "1") {
      return json({ date: isExhibitionDate(result) ? result : getDefaultExhibitionDate() });
    }
    if (action === "delete") return json({ ok: true });
    if (action === "publish") return json({ ok: true, id: result });
    const entry = result?.[0];
    if (!entry) return json(null);
    const photo = JSON.parse(entry[1][1]);
    const timestamp = typeof photo.sharedAt === "number" ? photo.sharedAt : Number(entry[0].split("-")[0]);
    return json({
      id: entry[0],
      photoId: photo.photoId ?? entry[0],
      date: getExhibitionDate(timestamp),
      cutouts: Array.isArray(photo) ? photo : Array.isArray(photo.cutouts) ? photo.cutouts : [],
    });
  } catch (error) {
    console.error("Exhibition relay failed", error);
    return json({ error: "전시 공유에 연결할 수 없습니다." }, 502);
  }
}

export function GET(request: Request) {
  return run(request, "read");
}

export function POST(request: Request) {
  return run(request, "publish");
}

export function DELETE(request: Request) {
  return run(request, "delete");
}

export function PATCH(request: Request) {
  return run(request, "select");
}
