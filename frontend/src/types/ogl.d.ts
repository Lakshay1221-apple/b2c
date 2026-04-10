declare module 'ogl' {
  export class Renderer {
    constructor(options?: Record<string, unknown>);
    gl: WebGL2RenderingContext & { canvas: HTMLCanvasElement };
    setSize(width: number, height: number): void;
    render(options: { scene: Mesh }): void;
  }
  export class Program {
    constructor(gl: WebGL2RenderingContext, options?: Record<string, unknown>);
    uniforms: Record<string, { value: unknown }>;
  }
  export class Mesh {
    constructor(gl: WebGL2RenderingContext, options?: Record<string, unknown>);
  }
  export class Triangle {
    constructor(gl: WebGL2RenderingContext);
  }
  export class Texture {
    constructor(gl: WebGL2RenderingContext, options?: Record<string, unknown>);
    minFilter: number;
    magFilter: number;
    wrapS: number;
    wrapT: number;
    [key: string]: unknown;
  }
}
