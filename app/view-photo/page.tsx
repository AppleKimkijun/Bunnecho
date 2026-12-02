"use client";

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
import { PhotoBoard, PhotoBoardBackground, PHOTO_BOARD_ASSETS } from "@/components/photo-board";

const BOARD_WIDTH = 1512;
const BOARD_HEIGHT = 982;
// The artwork starts 85px from the design edges, so the stage can grow slightly.
const BOARD_CONTENT_SCALE = 1.09;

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
  const [scale, setScale] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const resize = () => setScale({
      x: window.innerWidth / BOARD_WIDTH,
      y: window.innerHeight / BOARD_HEIGHT,
    });
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const photos = useSyncExternalStore(
    subscribePhotos,
    listPhotos,
    getPhotosServerSnapshot,
  );
  const latestPhoto = photos[0] ?? null;
  const photo = latestPhoto?.dataUrl ?? null;
  const [readyPhoto, setReadyPhoto] = useState<string | null>();
  const screenReady = scale.x > 0 && scale.y > 0 && readyPhoto === photo;

  useEffect(() => {
    let cancelled = false;
    void preloadImages(photo ? [...PHOTO_BOARD_ASSETS, photo] : PHOTO_BOARD_ASSETS).then(() => {
      if (!cancelled) setReadyPhoto(photo);
    });
    return () => { cancelled = true; };
  }, [photo]);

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
      if (faceCutouts.length === 0) {
        setShareError("공유할 컷아웃이 없어요.");
        setShareModal(null);
        return;
      }
      const response = await fetch("/api/exhibition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: latestPhoto.id, cutouts: faceCutouts }),
      });
      if (!response.ok) {
        throw new Error("전시 화면에 사진을 보내지 못했습니다.");
      }
      upsertSharedFaces(latestPhoto.id, faceCutouts);
      setShareModal("success");
    } catch {
      setShareError("공유에 실패했어요. 다시 시도해주세요.");
      setShareModal(null);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <main className="fixed inset-0 overflow-hidden bg-white" aria-busy={!screenReady}>
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left overflow-hidden"
        style={{
          width: BOARD_WIDTH,
          height: BOARD_HEIGHT,
          transform: `scale(${scale.x}, ${scale.y})`,
          visibility: screenReady ? "visible" : "hidden",
        }}
      >
        <PhotoBoardBackground />
      </div>
      <div
        className="absolute left-1/2 top-1/2 origin-center"
        style={{
          width: BOARD_WIDTH,
          height: BOARD_HEIGHT,
          transform: `translate(-50%, -50%) scale(${Math.min(scale.x, scale.y) * BOARD_CONTENT_SCALE})`,
          visibility: screenReady ? "visible" : "hidden",
        }}
      >
        <PhotoBoard
          photo={photo}
          onShare={handleShareClick}
          shareDisabled={!latestPhoto || isSharing}
          error={shareError}
        />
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
    </main>
  );
}
