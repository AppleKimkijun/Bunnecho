"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createBunnyShareCutoutDataUrls } from "@/lib/bunny-share-cutout";
import {
  getPhotosServerSnapshot,
  listPhotos,
  subscribePhotos,
} from "@/lib/photo-store";
import { getPhotoOverlaySnapshot } from "@/lib/photo-overlay-store";
import { getRawPhoto } from "@/lib/photo-raw-store";
import {
  upsertSharedFaces,
  wasPhotoShared,
} from "@/lib/shared-face-store";
import { preloadImages } from "@/lib/preload-images";
import { PolaroidPhoto } from "@/components/polaroid-photo";

const BOARD_URL = "/img/board/board.png";
const BOARD_LOGO_URL = "/img/board/board_logo.png";

const BOARD_ASPECT = 2048 / 1185;
// 보드 PNG의 나무 테두리는 1948px에서 끝나며, 이후는 투명 여백이다.
const BOARD_VISIBLE_RIGHT_RATIO = 1948 / 2048;
const BUTTON_ASPECT = 2501 / 1181;

/** scale 1 기준 레이아웃 (화면에 맞춰 비율로 축소·확대) */
const LAYOUT_BASE = {
  boardWidth: 1140,
  buttonWidth: 208,
  rowGap: 24,
  columnGap: 0,
} as const;

/** 보드 안 촬영 사진 위치·크기 — 보드 PNG 기준 % + px 보정 (scale 1 기준) */
const BOARD_PHOTO_AREA = {
  left: "calc(17% + 50px)",
  top: "calc(18% - 20px - 2rem)",
  width: "calc(66% - 100px)",
  height: "calc(66% + 100px)",
} as const;

/** 보드 왼쪽 상단 로고 */
const BOARD_LOGO_AREA = {
  left: "-.5rem",
  top: "-1rem",
  width: "19%",
} as const;

function getBoardHeight(boardWidth: number) {
  return boardWidth / BOARD_ASPECT;
}

function getLayoutMetrics(isStacked: boolean) {
  const boardHeight = getBoardHeight(LAYOUT_BASE.boardWidth);
  const buttonHeight = LAYOUT_BASE.buttonWidth / BUTTON_ASPECT;

  if (isStacked) {
    return {
      contentWidth: LAYOUT_BASE.boardWidth,
      contentHeight:
        boardHeight + LAYOUT_BASE.columnGap + buttonHeight * 2 + 16,
    };
  }

  return {
    contentWidth:
      LAYOUT_BASE.boardWidth + LAYOUT_BASE.rowGap + LAYOUT_BASE.buttonWidth,
    contentHeight: Math.max(boardHeight, buttonHeight * 2 + 20),
  };
}

function useViewPhotoScale(isStacked: boolean) {
  const [scale, setScale] = useState(1);
  const [buttonOffset, setButtonOffset] = useState(0);

  useEffect(() => {
    const updateScale = () => {
      const padding = 56;
      const { contentWidth, contentHeight } = getLayoutMetrics(isStacked);
      const availableWidth = window.innerWidth - padding * 2;
      const availableHeight = window.innerHeight - padding * 2;

      const nextScale = Math.min(
        availableWidth / contentWidth,
        availableHeight / contentHeight,
      );

      const fittedScale = Math.max(0.42, Math.min(nextScale, 1.85));
      const outsideSpace = (window.innerWidth / fittedScale - contentWidth) / 2;
      setScale(fittedScale);
      const boardRightInset = LAYOUT_BASE.boardWidth * (1 - BOARD_VISIBLE_RIGHT_RATIO);
      setButtonOffset(isStacked ? 0 : (outsideSpace - LAYOUT_BASE.rowGap - boardRightInset) / 2);
    };

    updateScale();
    window.addEventListener("resize", updateScale);

    return () => {
      window.removeEventListener("resize", updateScale);
    };
  }, [isStacked]);

  return { scale, buttonOffset };
}

const IMAGE_BUTTON_CLASS =
  "block w-full cursor-pointer transition-transform duration-200 ease-out hover:scale-[1.1] hover:-translate-y-1 active:scale-[0.96] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100 disabled:hover:translate-y-0";

function ShareModalShell({
  children,
  onClose,
  labelledBy,
  wide = false,
}: {
  children: ReactNode;
  onClose: () => void;
  labelledBy: string;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`relative w-full ${wide ? "max-w-[440px]" : "max-w-[380px]"} rounded-[28px] border border-white/80 bg-[#f7f5f5] px-6 py-6 shadow-[0_18px_36px_rgba(0,0,0,0.45)]`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        {children}
      </div>
    </div>
  );
}

function ShareConfirmModal({
  onConfirm,
  onCancel,
  isSharing,
  alreadyShared,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  isSharing: boolean;
  alreadyShared: boolean;
}) {
  return (
    <ShareModalShell onClose={onCancel} labelledBy="share-confirm-title" wide={alreadyShared}>
      <p
        id="share-confirm-title"
        className="px-1 text-[17px] leading-[1.4] font-bold text-[#373737]"
      >
        {alreadyShared
          ? "이미 공유한 사진입니다. 다시 공유하시겠습니까?"
          : "사진을 공유하시겠어요?"}
      </p>
      {!alreadyShared ? (
        <p className="mt-2 px-1 text-[15px] leading-[1.4] text-[#858585]">
          공유한 사진은 버네코 아지트에 표시되며,<br />
          다른 방문객들도 함께 볼 수 있습니다.
        </p>
      ) : null}

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSharing}
          className="h-11 flex-1 cursor-pointer rounded-full bg-[#d9d9d9] px-3 text-[17px] font-medium text-[#373737] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          취소
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSharing}
          className="h-11 flex-1 cursor-pointer rounded-full bg-[#cc98aa] px-3 text-[17px] font-medium text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSharing ? "공유 중..." : alreadyShared ? "다시 공유하기" : "공유"}
        </button>
      </div>
    </ShareModalShell>
  );
}

function ShareSuccessModal({ onClose }: { onClose: () => void }) {
  return (
    <ShareModalShell onClose={onClose} labelledBy="share-success-title">
      <p
        id="share-success-title"
        className="px-1 text-[17px] leading-[1.4] font-bold text-[#373737]"
      >
        사진이 공유되었어요!
      </p>
      <p className="mt-2 px-1 text-[15px] leading-[1.4] text-[#858585]">
        버네코 아지트에서 확인할 수 있어요.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[#cc98aa] px-3 text-[17px] font-medium text-white transition hover:brightness-95"
      >
        확인
      </button>
    </ShareModalShell>
  );
}

export default function ViewPhotoPage() {
  const [shareModal, setShareModal] = useState<"confirm" | "success" | null>(
    null,
  );
  const [shareError, setShareError] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [alreadyShared, setAlreadyShared] = useState(false);
  const [isStacked, setIsStacked] = useState(false);
  const { scale, buttonOffset } = useViewPhotoScale(isStacked);

  const photos = useSyncExternalStore(
    subscribePhotos,
    listPhotos,
    getPhotosServerSnapshot,
  );
  const latestPhoto = photos[0] ?? null;
  const [assetsReady, setAssetsReady] = useState(false);
  const [readyPhoto, setReadyPhoto] = useState<string | null>();
  const screenReady = assetsReady && readyPhoto === (latestPhoto?.dataUrl ?? null);

  useEffect(() => {
    let cancelled = false;
    void preloadImages([BOARD_URL, BOARD_LOGO_URL]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const syncStacked = () => {
      setIsStacked(media.matches);
    };

    syncStacked();
    media.addEventListener("change", syncStacked);

    return () => {
      media.removeEventListener("change", syncStacked);
    };
  }, []);

  const handleShareClick = () => {
    if (!latestPhoto || isSharing) {
      return;
    }

    setShareError(null);
    setAlreadyShared(wasPhotoShared(latestPhoto.id));
    setShareModal("confirm");
  };

  const handleShareConfirm = async () => {
    if (!latestPhoto || isSharing) {
      return;
    }

    setIsSharing(true);
    setShareError(null);

    try {
      const overlaySnapshot = getPhotoOverlaySnapshot(latestPhoto.id);
      const useSavedComposite = Boolean(overlaySnapshot?.frames.length);
      let sourcePhotoDataUrl = latestPhoto.dataUrl;
      if (!useSavedComposite) {
        let rawPhotoDataUrl: string | null = null;
        for (let attempt = 0; attempt < 5 && !rawPhotoDataUrl; attempt += 1) {
          rawPhotoDataUrl = await getRawPhoto(latestPhoto.id);
          if (!rawPhotoDataUrl && attempt < 4) {
            await new Promise((resolve) => window.setTimeout(resolve, 40));
          }
        }
        sourcePhotoDataUrl = rawPhotoDataUrl ?? latestPhoto.dataUrl;
      }
      const faceCutouts = await createBunnyShareCutoutDataUrls(
        sourcePhotoDataUrl,
        overlaySnapshot,
        useSavedComposite,
      );
      if (faceCutouts.length > 0) {
        const response = await fetch("/api/exhibition", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photoId: latestPhoto.id, cutouts: faceCutouts }),
        });
        if (!response.ok) throw new Error("전시 화면에 사진을 보내지 못했습니다.");
      }
      if (upsertSharedFaces(latestPhoto.id, faceCutouts) === 0) {
        setShareError("공유할 컷아웃이 없어요.");
        setShareModal(null);
        return;
      }
      setShareModal("success");
    } catch {
      setShareError("공유에 실패했어요. 다시 시도해주세요.");
      setShareModal(null);
    } finally {
      setIsSharing(false);
    }
  };

  const boardHeight = getBoardHeight(LAYOUT_BASE.boardWidth);

  return (
    <main className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-white" aria-busy={!screenReady}>
      <div className="h-full w-full" style={{ visibility: screenReady ? "visible" : "hidden" }}>
      <div className="absolute inset-0 bg-white" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 grid grid-cols-3 px-[1.65%] pt-[1.2%] text-[clamp(10px,1.2vw,18px)] tracking-tight text-[#858585]">
        <span className="font-semibold">The Echo Callaing me</span>
        <span className="text-center">Blushing Mood Makeup</span>
        <span className="text-right">The Echo Callaing me</span>
      </div>

      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <div
          className={`flex origin-center items-center ${
            isStacked ? "flex-col" : "flex-row"
          }`}
          style={{
            transform: `scale(${scale})`,
            gap: isStacked ? LAYOUT_BASE.columnGap : LAYOUT_BASE.rowGap,
          }}
        >
          <div
            className="relative shrink-0"
            style={{ width: LAYOUT_BASE.boardWidth, height: boardHeight }}
          >
            <img
              src={BOARD_URL}
              alt=""
              className="block h-full w-full select-none object-contain object-center"
              draggable={false}
            />

            <a
              href="/share-face"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share Face"
              onClick={(event) => {
                const popup = window.open(
                  "",
                  "_blank",
                  `popup=yes,width=${Math.min(1440, window.screen.availWidth)},height=${Math.min(900, window.screen.availHeight)}`,
                );
                if (!popup) return;
                popup.opener = null;
                popup.location.replace("/share-face");
                event.preventDefault();
              }}
              className={`absolute h-auto ${IMAGE_BUTTON_CLASS}`}
              style={{
                left: BOARD_LOGO_AREA.left,
                top: BOARD_LOGO_AREA.top,
                width: BOARD_LOGO_AREA.width,
              }}
            >
              <img
                src={BOARD_LOGO_URL}
                alt=""
                className="h-auto w-full select-none"
                draggable={false}
              />
            </a>

            <div
              className="absolute flex items-center justify-center "
              style={{
                left: BOARD_PHOTO_AREA.left,
                top: BOARD_PHOTO_AREA.top,
                width: BOARD_PHOTO_AREA.width,
                height: BOARD_PHOTO_AREA.height,
              }}
            >
              <PolaroidPhoto
                src={latestPhoto?.dataUrl ?? null}
                rotationDeg={-2.5}
                onReady={setReadyPhoto}
              />
            </div>
          </div>

          <div
            className="flex shrink-0 flex-col items-center"
            style={{
              width: LAYOUT_BASE.buttonWidth,
              gap: isStacked ? 16 : 48,
              transform: `translateX(${buttonOffset - 5 / scale}px)`,
            }}
          >
            <Link
              href="/"
              className="flex h-[62px] w-[208px] items-center justify-center rounded-[14px] border border-[#dedede] bg-white text-[32px] font-medium text-[#444] shadow-[0_4px_8px_rgba(0,0,0,0.16)] transition hover:bg-neutral-50 active:scale-95"
            >
              Retake
            </Link>

            <button
              type="button"
              onClick={handleShareClick}
              disabled={!latestPhoto || isSharing}
              className="flex h-[62px] w-[208px] cursor-pointer items-center justify-center rounded-[14px] border border-[#626264] bg-[#737173] text-[32px] font-medium text-[#f5dce7] shadow-[0_4px_8px_rgba(0,0,0,0.2)] transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed"
            >
              Share
            </button>

            {shareError ? (
              <p className="text-center text-sm font-medium text-red-600">
                {shareError}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {shareModal === "confirm" ? (
        <ShareConfirmModal
          onConfirm={handleShareConfirm}
          onCancel={() => setShareModal(null)}
          isSharing={isSharing}
          alreadyShared={alreadyShared}
        />
      ) : null}

      {shareModal === "success" ? (
        <ShareSuccessModal onClose={() => setShareModal(null)} />
      ) : null}
      </div>
    </main>
  );
}
