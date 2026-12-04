"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getShareFaceBubbleSize } from "@/lib/share-face-size";
import {
  getVisibleBounds,
  makeAlphaShape,
  visiblePixelsOverlap,
  type AlphaShape,
} from "@/lib/share-face-collision";
import { getDefaultExhibitionDate } from "@/lib/exhibition-dates";
import type { SharedFaceCutout, SharedFaceItem } from "@/lib/shared-face-store";

type ExhibitionPhoto = { id: string; photoId: string; date: string; cutouts: SharedFaceCutout[] };

const BG_URL = "/img/background/share-face-snow.gif";

type Bubble = {
  id: string;
  src: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
};

type CachedShape = { src: string; shape: AlphaShape };

function getActiveShapes(bubbles: Bubble[], cache: Map<string, CachedShape>) {
  return new Map(
    bubbles.flatMap((bubble) => {
      const cached = cache.get(bubble.id);
      return cached?.src === bubble.src
        ? [[bubble.id, cached.shape] as const]
        : [];
    }),
  );
}

function hashToUnit(seed: string) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function seedRange(seed: string, min: number, max: number) {
  return min + hashToUnit(seed) * (max - min);
}

function seedSign(seed: string) {
  return hashToUnit(seed) > 0.5 ? 1 : -1;
}

function makeBubble(
  item: SharedFaceItem,
  width: number,
  height: number,
): Bubble {
  const baseSize = seedRange(`${item.id}-size`, 165, 210);
  const size = getShareFaceBubbleSize(
    baseSize,
    item.frameIndices?.length ?? 1,
    width,
    height,
  );
  const maxX = Math.max(width - size, 1);
  const maxY = Math.max(height - size, 1);

  return {
    id: item.id,
    src: item.dataUrl,
    size,
    x: seedRange(`${item.id}-x`, 0, maxX),
    y: seedRange(`${item.id}-y`, 0, maxY),
    vx: seedRange(`${item.id}-vx`, 0.8, 2) * seedSign(`${item.id}-sx`),
    vy: seedRange(`${item.id}-vy`, 0.7, 1.8) * seedSign(`${item.id}-sy`),
  };
}

function getBubbleCenter(bubble: Bubble) {
  return {
    cx: bubble.x + bubble.size / 2,
    cy: bubble.y + bubble.size / 2,
  };
}

function clampBubbleToBounds(
  bubble: Bubble,
  width: number,
  height: number,
  shape?: AlphaShape,
) {
  const bounds = shape
    ? getVisibleBounds(bubble, shape)
    : {
        left: bubble.x,
        top: bubble.y,
        right: bubble.x + bubble.size,
        bottom: bubble.y + bubble.size,
      };
  bubble.x += Math.max(0, -bounds.left) - Math.max(0, bounds.right - width);
  bubble.y += Math.max(0, -bounds.top) - Math.max(0, bounds.bottom - height);
}

function bounceBubbleOffWalls(
  bubble: Bubble,
  width: number,
  height: number,
  shape: AlphaShape,
) {
  const bounds = getVisibleBounds(bubble, shape);
  if (bounds.left <= 0) {
    bubble.x -= bounds.left;
    bubble.vx = Math.abs(bubble.vx);
  } else if (bounds.right >= width) {
    bubble.x += width - bounds.right;
    bubble.vx = -Math.abs(bubble.vx);
  }

  if (bounds.top <= 0) {
    bubble.y -= bounds.top;
    bubble.vy = Math.abs(bubble.vy);
  } else if (bounds.bottom >= height) {
    bubble.y += height - bounds.bottom;
    bubble.vy = -Math.abs(bubble.vy);
  }
}

function resolveBubblePairCollisions(
  bubbles: Bubble[],
  shapes: Map<string, AlphaShape>,
) {
  for (let i = 0; i < bubbles.length; i += 1) {
    for (let j = i + 1; j < bubbles.length; j += 1) {
      const a = bubbles[i];
      const b = bubbles[j];
      const aShape = shapes.get(a.id);
      const bShape = shapes.get(b.id);
      if (!aShape || !bShape || !visiblePixelsOverlap(a, aShape, b, bShape))
        continue;

      const aBounds = getVisibleBounds(a, aShape);
      const bBounds = getVisibleBounds(b, bShape);
      const dx =
        (bBounds.left + bBounds.right - aBounds.left - aBounds.right) / 2;
      const dy =
        (bBounds.top + bBounds.bottom - aBounds.top - aBounds.bottom) / 2;
      const distance = Math.hypot(dx, dy) || 1;
      const nx = dx / distance || 1;
      const ny = dy / distance;
      const startAX = a.x;
      const startAY = a.y;
      const startBX = b.x;
      const startBY = b.y;
      let low = 0;
      let high = Math.max(a.size, b.size) * 2;
      for (let step = 0; step < 10; step += 1) {
        const offset = (low + high) / 2;
        a.x = startAX - (nx * offset) / 2;
        a.y = startAY - (ny * offset) / 2;
        b.x = startBX + (nx * offset) / 2;
        b.y = startBY + (ny * offset) / 2;
        if (visiblePixelsOverlap(a, aShape, b, bShape)) low = offset;
        else high = offset;
      }
      a.x = startAX - (nx * (high + 1)) / 2;
      a.y = startAY - (ny * (high + 1)) / 2;
      b.x = startBX + (nx * (high + 1)) / 2;
      b.y = startBY + (ny * (high + 1)) / 2;

      const dvx = b.vx - a.vx;
      const dvy = b.vy - a.vy;
      const velAlongNormal = dvx * nx + dvy * ny;
      if (velAlongNormal < 0) {
        const impulse = -velAlongNormal;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
      }
    }
  }
}

export default function ShareFacePage() {
  const [sharedFaces, setSharedFaces] = useState<SharedFaceItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const photos = useRef(new Map<string, ExhibitionPhoto>());

  const [connectionStatus, setConnectionStatus] = useState("");
  const seenPhoto = useRef("0-0");

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    const { signal } = controller;

    async function syncPhotos() {
      const selection = await fetch("/api/exhibition?selection=1", { signal });
      if (!selection.ok) throw new Error("전시 날짜를 불러오지 못했습니다.");
      const { date } = await selection.json() as { date: string };
      while (!signal.aborted) {
        const response = await fetch(`/api/exhibition?after=${seenPhoto.current}`, { signal });
        if (!response.ok) throw new Error("전시 사진을 불러오지 못했습니다.");
        const photo: ExhibitionPhoto | null = await response.json();
        if (signal.aborted) return;
        if (!photo) break;
        photos.current.set(photo.photoId, photo);
        seenPhoto.current = photo.id;
      }
      if (signal.aborted) return;
      const day = date ?? getDefaultExhibitionDate();
      setSelectedDate(day);
      setSharedFaces([...photos.current.values()].filter((photo) => photo.date === day).flatMap((photo) => {
        const createdAt = new Date(Number(photo.id.split("-")[0])).toISOString();
        return photo.cutouts.map(({ dataUrl, frameIndices }) => {
          const indices = [...new Set(frameIndices)].sort((a, b) => a - b);
          return { id: `${photo.photoId}:${indices.join("+")}`, photoId: photo.photoId, dataUrl, frameIndices: indices, createdAt };
        });
      }));
    }

    async function subscribe() {
      try {
        const response = await fetch("/api/exhibition?live=1", { signal });
        if (signal.aborted) return;
        if (response.status === 503) {
          setConnectionStatus("전시 공유가 설정되지 않았습니다.");
          return;
        }
        if (!response.ok || !response.body) throw new Error("전시 공유 연결 실패");

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let pending = "";
        try {
          for (;;) {
            const { value, done } = await reader.read();
            if (done || signal.aborted) break;
            const lines = (pending + value).split("\n");
            pending = lines.pop() ?? "";
            // Catch up after the subscription acknowledgement and after each publish notification.
            if (lines.some((line) => /^data: ?(subscribe|message),/.test(line))) {
              await syncPhotos();
              if (!signal.aborted) setConnectionStatus("");
            }
          }
        } finally {
          await reader.cancel().catch(() => {});
          reader.releaseLock();
        }
      } catch {
        if (!signal.aborted) setConnectionStatus("다시 연결하는 중…");
      }
      if (!signal.aborted) timer = window.setTimeout(subscribe, 1000);
    }
    void subscribe();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const shapesRef = useRef<Map<string, CachedShape>>(new Map());
  const [shapeVersion, setShapeVersion] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [hoveredBubbleId, setHoveredBubbleId] = useState<string | null>(null);

  const [unreadableFaces, setUnreadableFaces] = useState<Map<string, string>>(() => new Map());
  const memoFaces = useMemo(
    () => sharedFaces.filter((item) => unreadableFaces.get(item.id) !== item.dataUrl),
    [sharedFaces, unreadableFaces],
  );
  const hoveredBubble = useMemo(
    () => bubbles.find((bubble) => bubble.id === hoveredBubbleId) ?? null,
    [bubbles, hoveredBubbleId],
  );

  const updateHoveredBubble = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const pointerX = clientX - rect.left;
    const pointerY = clientY - rect.top;

    let nextHoveredId: string | null = null;

    for (const bubble of bubblesRef.current) {
      const { cx, cy } = getBubbleCenter(bubble);
      const hitRadius = bubble.size * 0.52;

      if (Math.hypot(pointerX - cx, pointerY - cy) <= hitRadius) {
        nextHoveredId = bubble.id;
        break;
      }
    }

    setHoveredBubbleId((current) =>
      current === nextHoveredId ? current : nextHoveredId,
    );
  };

  useEffect(() => {
    let cancelled = false;
    const unreadable = new Map<string, string>();
    void Promise.all(
      sharedFaces.map(async (item): Promise<[string, CachedShape] | null> => {
        const cached = shapesRef.current.get(item.id);
        if (cached?.src === item.dataUrl) return [item.id, cached];

        const image = new Image();
        image.src = item.dataUrl;
        try {
          await image.decode();
        } catch {
          unreadable.set(item.id, item.dataUrl);
          return null;
        }
        const scale = Math.min(
          1,
          384 / Math.max(image.naturalWidth, image.naturalHeight),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context)
          throw new Error("공유 이미지의 투명 영역을 읽을 수 없습니다.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const rgba = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data;
        return [
          item.id,
          {
            src: item.dataUrl,
            shape: makeAlphaShape(canvas.width, canvas.height, rgba),
          },
        ];
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        shapesRef.current = new Map(entries.filter((entry) => entry !== null));
        setUnreadableFaces(unreadable);
        setShapeVersion((version) => version + 1);
      })
      .catch((error) =>
        console.error("공유 이미지 충돌 영역을 읽지 못했습니다.", error),
      );
    return () => {
      cancelled = true;
    };
  }, [sharedFaces]);

  useEffect(() => {
    const width = containerRef.current?.clientWidth ?? window.innerWidth;
    const height = containerRef.current?.clientHeight ?? window.innerHeight;

    const existing = new Map(
      bubblesRef.current.map((bubble) => [bubble.id, bubble]),
    );
    const nextBubbles: Bubble[] = memoFaces.map((item) => {
      const current = existing.get(item.id);
      if (current && current.src === item.dataUrl) {
        return current;
      }
      if (current) {
        return {
          ...makeBubble(item, width, height),
          x: current.x,
          y: current.y,
          vx: current.vx,
          vy: current.vy,
          size: current.size,
        };
      }
      return makeBubble(item, width, height);
    });

    const shapes = getActiveShapes(nextBubbles, shapesRef.current);
    for (let pass = 0; pass < 6; pass += 1) {
      resolveBubblePairCollisions(nextBubbles, shapes);
      nextBubbles.forEach((bubble) =>
        clampBubbleToBounds(bubble, width, height, shapes.get(bubble.id)),
      );
    }

    bubblesRef.current = nextBubbles;
    setBubbles(nextBubbles.map((bubble) => ({ ...bubble })));
  }, [memoFaces]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = container;
      const facesById = new Map(memoFaces.map((item) => [item.id, item]));
      bubblesRef.current = bubblesRef.current.map((bubble) => {
        const item = facesById.get(bubble.id);
        if (!item) return bubble;
        const resized = {
          ...bubble,
          size: getShareFaceBubbleSize(
            seedRange(`${item.id}-size`, 165, 210),
            item.frameIndices?.length ?? 1,
            width,
            height,
          ),
        };
        clampBubbleToBounds(
          resized,
          width,
          height,
          shapesRef.current.get(bubble.id)?.shape,
        );
        return resized;
      });
      setBubbles(bubblesRef.current.map((bubble) => ({ ...bubble })));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [memoFaces]);

  useEffect(() => {
    if (bubblesRef.current.length === 0) {
      return;
    }

    let rafId = 0;

    const animate = () => {
      const width = containerRef.current?.clientWidth ?? window.innerWidth;
      const height = containerRef.current?.clientHeight ?? window.innerHeight;

      const next = bubblesRef.current.map((bubble) => ({
        ...bubble,
        x: bubble.x + bubble.vx,
        y: bubble.y + bubble.vy,
      }));
      const shapes = getActiveShapes(next, shapesRef.current);

      for (const bubble of next) {
        const shape = shapes.get(bubble.id);
        if (shape) bounceBubbleOffWalls(bubble, width, height, shape);
      }

      for (let pass = 0; pass < 3; pass += 1) {
        resolveBubblePairCollisions(next, shapes);
      }

      for (const bubble of next) {
        const shape = shapes.get(bubble.id);
        if (shape) bounceBubbleOffWalls(bubble, width, height, shape);
      }

      bubblesRef.current = next;
      setBubbles(next.map((bubble) => ({ ...bubble })));

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [memoFaces.length, shapeVersion]);

  const handleRemoveBubble = async (id: string) => {
    try {
      const response = await fetch(`/api/exhibition?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("공유 사진 삭제 실패");
    } catch {
      setConnectionStatus("사진을 삭제하지 못했습니다. 다시 시도해 주세요.");
      return;
    }

    setSharedFaces((current) => current.filter((face) => face.id !== id));
    bubblesRef.current = bubblesRef.current.filter(
      (bubble) => bubble.id !== id,
    );
    setBubbles((current) =>
      current.filter((bubble) => bubble.id !== id),
    );
    setHoveredBubbleId((current) => current === id ? null : current);
    setConnectionStatus("");
  };

  return (
    <main
      ref={containerRef}
      data-exhibition-date={selectedDate ?? undefined}
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#f4e8eb]"
    >
      <img src="/img/exhibition/wordmark.svg" alt="Bunnecho" width={271} height={44} className="pointer-events-none absolute left-[4%] top-[4.5%] z-10 h-auto w-[clamp(145px,24vw,400px)] brightness-0 invert" />

      <img
        src={BG_URL}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 h-full max-w-none object-fill"
        // 원본 GIF의 좌우 검정 띠(640px 중 각각 32px)를 제외한다.
        style={{ left: "-5.555556%", width: "111.111112%" }}
        draggable={false}
      />

      <span role="status" className="absolute right-4 top-4 z-30 rounded-lg bg-white/90 px-2 py-1 text-sm text-neutral-800 empty:hidden">
        {connectionStatus}
      </span>

      {bubbles.length > 0 ? (
        <div
          key={selectedDate}
          className="absolute inset-0 z-10 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
          onPointerMove={(event) => {
            updateHoveredBubble(event.clientX, event.clientY);
          }}
          onPointerLeave={() => {
            setHoveredBubbleId(null);
          }}
        >
          {bubbles.map((bubble) => (
            <img
              key={`${bubble.id}-${bubble.src.length}-${bubble.src.slice(-48)}`}
              src={bubble.src}
              alt="떠다니는 얼굴"
              className="pointer-events-none absolute select-none object-contain"
              style={{
                width: `${bubble.size}px`,
                height: `${bubble.size}px`,
                transform: `translate(${bubble.x}px, ${bubble.y}px)`,
                willChange: "transform",
              }}
            />
          ))}

          {hoveredBubble ? (
            <button
              type="button"
              aria-label="얼굴 삭제"
              className="absolute z-20 flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#cc98aa] drop-shadow-[0_2px_4px_rgba(110,65,85,0.25)] transition-colors duration-200 hover:text-[#b77c93] focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              style={{
                left: hoveredBubble.x + hoveredBubble.size / 2,
                top: hoveredBubble.y + hoveredBubble.size / 2,
                transform: "translate(-50%, -50%)",
              }}
              onPointerMove={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
              onClick={() => void handleRemoveBubble(hoveredBubble.id)}
            >
              <svg
                width={hoveredBubble.size * 1.15}
                height={hoveredBubble.size * 1.15}
                viewBox="0 0 100 100"
                fill="none"
                aria-hidden="true"
              >
                <path d="M27 27 73 73M73 27 27 73" stroke="white" strokeWidth="17" strokeLinecap="round" />
                <path d="M27 27 73 73M73 27 27 73" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />
                <path d="m28 25 18 18m26-18-9 9" stroke="#ffe9f0" strokeWidth="3" strokeLinecap="round" />
                <path d="m82 10 2.5 6.5L91 19l-6.5 2.5L82 28l-2.5-6.5L73 19l6.5-2.5Z" fill="#fff2c9" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
