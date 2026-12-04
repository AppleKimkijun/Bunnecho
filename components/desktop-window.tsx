"use client";

import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import {
  getTrafficLightColors,
  type TrafficLightColors,
} from "@/lib/window-traffic-lights";

export type DesktopWindowId = "camera" | "particle" | "frame" | "airdrop" | "hideout";

export type WindowLayout = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type ResizeEdge = "e" | "w" | "s" | "n" | "se" | "sw" | "ne" | "nw";

const WINDOW_MIN_WIDTH: Record<DesktopWindowId, number> = {
  camera: 280,
  particle: 260,
  frame: 260,
  airdrop: 190,
  hideout: 205,
};

const WINDOW_MIN_HEIGHT: Record<DesktopWindowId, number> = {
  camera: 300,
  particle: 140,
  frame: 160,
  airdrop: 165,
  hideout: 224,
};

export const DESKTOP_WINDOW_TITLE_BAR_HEIGHT = 36;

/** 저장된 레이아웃이 없을 때만 쓰는 초기 배치 */
export const DEFAULT_WINDOW_Z_ORDER: DesktopWindowId[] = [
  "camera",
  "frame",
  "particle",
  "airdrop",
  "hideout",
];

/** 1920×1080 전시 화면 기준 — 다른 해상도는 같은 배율로 맞춤 */
export const REFERENCE_VIEWPORT = { width: 1920, height: 1080 };

/** 기준 해상도에서의 창 위치·크기 — 여기서 수정하세요 */
export const REFERENCE_WINDOW_LAYOUTS: Record<DesktopWindowId, WindowLayout> = {
  camera: { x: 53.5, y: 185.22, width: 1184.5, height: 853.24 },
  particle: { x: 1272.8, y: 545.65, width: 541, height: 189.57 },
  frame: { x: 1170.8, y: 780, width: 682, height: 220 },
  airdrop: { x: 1307, y: 214, width: 213, height: 253 },
  hideout: { x: 1594.52, y: 89, width: 273, height: 224 },
};

/** @deprecated REFERENCE_WINDOW_LAYOUTS 사용 */
export const DEFAULT_WINDOW_LAYOUTS = REFERENCE_WINDOW_LAYOUTS;

export function createDefaultWindowLayouts(
  canvasHeight = REFERENCE_VIEWPORT.height,
  layouts = REFERENCE_WINDOW_LAYOUTS,
): Record<DesktopWindowId, WindowLayout> {
  const heightRatio = canvasHeight / REFERENCE_VIEWPORT.height;
  const fitHeight = (layout: WindowLayout) => ({
    ...layout,
    y: layout.y * heightRatio,
    height: layout.height * heightRatio,
  });
  return {
    camera: fitHeight(layouts.camera),
    particle: fitHeight(layouts.particle),
    frame: fitHeight(layouts.frame),
    airdrop: fitHeight(layouts.airdrop),
    hideout: fitHeight(layouts.hideout),
  };
}

export function clampLayout(
  layout: WindowLayout,
  minWidth: number,
  minHeight: number,
  canvasHeight = REFERENCE_VIEWPORT.height,
  canvasWidth = REFERENCE_VIEWPORT.width,
): WindowLayout {
  const width = Math.min(canvasWidth, Math.max(minWidth, layout.width));
  const height = Math.min(canvasHeight, Math.max(minHeight, layout.height));
  const x = Math.min(canvasWidth - width, Math.max(0, layout.x));
  const y = Math.min(canvasHeight - height, Math.max(0, layout.y));

  return { x, y, width, height };
}

function applyResize(
  edge: ResizeEdge,
  origin: WindowLayout,
  dx: number,
  dy: number,
  minWidth: number,
  minHeight: number,
  canvasHeight = REFERENCE_VIEWPORT.height,
  canvasWidth = REFERENCE_VIEWPORT.width,
): WindowLayout {
  let { x, y, width, height } = origin;

  if (edge.includes("e")) {
    width = origin.width + dx;
  }
  if (edge.includes("w")) {
    width = origin.width - dx;
    x = origin.x + dx;
  }
  if (edge.includes("s")) {
    height = origin.height + dy;
  }
  if (edge.includes("n")) {
    height = origin.height - dy;
    y = origin.y + dy;
  }

  if (width < minWidth) {
    if (edge.includes("w")) {
      x -= minWidth - width;
    }
    width = minWidth;
  }
  if (height < minHeight) {
    if (edge.includes("n")) {
      y -= minHeight - height;
    }
    height = minHeight;
  }

  return clampLayout({ x, y, width, height }, minWidth, minHeight, canvasHeight, canvasWidth);
}

function MacTrafficLights({ colors }: { colors: TrafficLightColors }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      <span
        className="size-3 rounded-full"
        style={{ backgroundColor: colors.close }}
      />
      <span
        className="size-3 rounded-full"
        style={{ backgroundColor: colors.minimize }}
      />
      <span
        className="size-3 rounded-full"
        style={{ backgroundColor: colors.maximize }}
      />
    </div>
  );
}

function MacWindow({
  children,
  className = "",
  titleBar,
  trafficLightColors,
  onTitleBarPointerDown,
}: {
  children: ReactNode;
  className?: string;
  titleBar?: ReactNode;
  trafficLightColors: TrafficLightColors;
  onTitleBarPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-black/10 bg-[#ececec] shadow-[0_4px_12px_rgba(0,0,0,0.12),0_16px_48px_rgba(0,0,0,0.22),0_32px_80px_rgba(0,0,0,0.18)] ${className}`}
    >
      <div
        className={`relative flex h-9 shrink-0 touch-none items-center border-b border-black/8 bg-[#f5f5f5] px-3 select-none active:cursor-grabbing ${
          onTitleBarPointerDown ? "cursor-grab" : ""
        }`}
        onPointerDown={onTitleBarPointerDown}
      >
        <MacTrafficLights colors={trafficLightColors} />
        {titleBar ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {titleBar}
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

type ResizeHandleProps = {
  edge: ResizeEdge;
  className: string;
  cursor: string;
  onResizeStart: (
    event: ReactPointerEvent<HTMLDivElement>,
    edge: ResizeEdge,
  ) => void;
};

function ResizeHandle({
  edge,
  className,
  cursor,
  onResizeStart,
}: ResizeHandleProps) {
  return (
    <div
      className={`absolute z-20 touch-none ${className}`}
      style={{ cursor }}
      onPointerDown={(event) => onResizeStart(event, edge)}
      aria-hidden
    />
  );
}

type DesktopWindowProps = {
  layout: WindowLayout;
  zIndex: number;
  scale: number;
  canvasHeight: number;
  canvasWidth: number;
  windowId: DesktopWindowId;
  titleBar?: ReactNode;
  footer?: ReactNode;
  onLayoutChange: (layout: WindowLayout) => void;
  onFocus: () => void;
  children: ReactNode;
};

export function DesktopWindow({
  layout,
  zIndex,
  scale,
  canvasHeight,
  canvasWidth,
  windowId,
  titleBar,
  footer,
  onLayoutChange,
  onFocus,
  children,
}: DesktopWindowProps) {
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const resizeStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: WindowLayout;
    edge: ResizeEdge;
  } | null>(null);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const minWidth = WINDOW_MIN_WIDTH[windowId];
  const minHeight = WINDOW_MIN_HEIGHT[windowId];
  const bare = windowId === "hideout";
  const trafficLightColors = getTrafficLightColors(windowId === "airdrop" || bare ? undefined : windowId);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const dragState = dragStateRef.current;
      if (dragState && event.pointerId === dragState.pointerId) {
        const nextX = dragState.originX + (event.clientX - dragState.startX) / scale;
        const nextY = dragState.originY + (event.clientY - dragState.startY) / scale;
        onLayoutChange(
          clampLayout(
            {
              ...layoutRef.current,
              x: nextX,
              y: nextY,
            },
            minWidth,
            minHeight,
            canvasHeight,
            canvasWidth,
          ),
        );
        return;
      }

      const resizeState = resizeStateRef.current;
      if (resizeState && event.pointerId === resizeState.pointerId) {
        const dx = (event.clientX - resizeState.startX) / scale;
        const dy = (event.clientY - resizeState.startY) / scale;
        onLayoutChange(
          applyResize(
            resizeState.edge,
            resizeState.origin,
            dx,
            dy,
            minWidth,
            minHeight,
            canvasHeight,
            canvasWidth,
          ),
        );
      }
    };

    const endInteraction = (event: PointerEvent) => {
      if (dragStateRef.current?.pointerId === event.pointerId) {
        dragStateRef.current = null;
      }
      if (resizeStateRef.current?.pointerId === event.pointerId) {
        resizeStateRef.current = null;
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endInteraction);
    window.addEventListener("pointercancel", endInteraction);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endInteraction);
      window.removeEventListener("pointercancel", endInteraction);
    };
  }, [minHeight, minWidth, onLayoutChange, scale, canvasHeight, canvasWidth]);

  const handleTitleBarPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    onFocus();
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: layout.x,
      originY: layout.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleResizePointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
    edge: ResizeEdge,
  ) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    onFocus();
    resizeStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: layout,
      edge,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  return (
    <div
      className={`absolute touch-none ${bare ? "cursor-grab select-none active:cursor-grabbing" : ""}`}
      style={{
        left: layout.x,
        top: layout.y,
        width: layout.width,
        height: layout.height,
        zIndex,
      }}
      onPointerDown={(event) => {
        if (bare && !(event.target as Element).closest("a, button")) {
          handleTitleBarPointerDown(event);
        } else {
          onFocus();
        }
      }}
    >
      <div className="relative h-full">
        {bare ? children : (
          <MacWindow
            titleBar={titleBar}
            trafficLightColors={trafficLightColors}
            onTitleBarPointerDown={handleTitleBarPointerDown}
          >
            {children}
          </MacWindow>
        )}

        <ResizeHandle
          edge="e"
          className={bare ? "top-2 right-0 bottom-2 w-2" : "top-9 right-0 bottom-2 w-2"}
          cursor="ew-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="w"
          className={bare ? "top-2 bottom-2 left-0 w-2" : "top-9 bottom-2 left-0 w-2"}
          cursor="ew-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="s"
          className="right-2 bottom-0 left-2 h-2"
          cursor="ns-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="n"
          className={bare ? "top-0 right-2 left-2 h-2" : "top-9 right-2 left-2 h-1"}
          cursor="ns-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="se"
          className="right-0 bottom-0 h-4 w-4"
          cursor="nwse-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="sw"
          className="bottom-0 left-0 h-4 w-4"
          cursor="nesw-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="ne"
          className={bare ? "top-0 right-0 h-3 w-3" : "top-9 right-0 h-3 w-3"}
          cursor="nesw-resize"
          onResizeStart={handleResizePointerDown}
        />
        <ResizeHandle
          edge="nw"
          className={bare ? "top-0 left-0 h-3 w-3" : "top-9 left-0 h-3 w-3"}
          cursor="nwse-resize"
          onResizeStart={handleResizePointerDown}
        />
      </div>

      {footer}
    </div>
  );
}
