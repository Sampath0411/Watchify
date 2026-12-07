declare module 'liquid-gl' {
  export interface LiquidGLInstance {
    destroy?: () => void;
    setTint?: (tint: string | null) => void;
    setDraggable?: (draggable: boolean) => void;
  }

  export interface LiquidGLInterface {
    (options?: Record<string, unknown>): LiquidGLInstance | LiquidGLInstance[];
    registerDynamic?: (target: string | Element[]) => void;
    syncWith?: () => { lenis?: unknown; locomotiveScroll?: unknown };
  }

  const liquidGL: LiquidGLInterface;
  export default liquidGL;
}
