import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DesktopWindowId, WindowLayout } from "@/components/desktop-window";

type LayoutStore = {
  layouts: Partial<Record<DesktopWindowId, WindowLayout>>;
  saveLayout: (id: DesktopWindowId, layout: WindowLayout) => void;
};

export const useWindowLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      layouts: {},
      saveLayout: (id, layout) =>
        set(({ layouts }) => ({ layouts: { ...layouts, [id]: layout } })),
    }),
    {
      name: "bunnecho-window-layouts",
      version: 5,
      migrate: (persisted, version) => {
        const state = persisted as Pick<LayoutStore, "layouts">;
        if (!state?.layouts) return { layouts: {} };
        const layouts = { ...state.layouts };
        if (version === 0) for (const id of ["camera", "particle", "frame"] as const) {
          const layout = state.layouts[id];
          if (!layout) continue;
          layouts[id] = {
            x: layout.x * (1920 / 1512),
            y: layout.y * (1080 / 982),
            width: layout.width * (1920 / 1512),
            height: layout.height * (1080 / 982),
          };
        }
        // Older layouts could cover the wordmark or cross into the AirDrop column.
        const camera = layouts.camera;
        if (version < 2 && camera && (camera.y < 185 || camera.x + camera.width > 1280)) {
          delete layouts.camera;
        } else if (version === 3 && camera && camera.height >= 318) {
          layouts.camera = { ...camera, y: camera.y + 18, height: camera.height - 18 };
        }
        // The old auto-height observer could save a full-height particle window.
        if (layouts.particle && layouts.particle.height > 380) {
          delete layouts.particle;
        }
        const hideout = layouts.hideout;
        if (version < 5 && hideout &&
            Math.abs(hideout.x - 1626.52) < 1 && Math.abs(hideout.y - 77) < 1 &&
            Math.abs(hideout.width - 257) < 1 && Math.abs(hideout.height - 248) < 1) {
          delete layouts.hideout;
        }
        return { layouts };
      },
    },
  ),
);
