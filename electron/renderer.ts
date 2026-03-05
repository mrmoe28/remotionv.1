import path from "path";

export interface RenderConfig {
  projectData: any;
  format: "mp4" | "gif" | "webm" | "png";
  outputPath: string;
  quality: number;
}

export async function renderProject(
  config: RenderConfig,
  onProgress: (progress: number) => void
): Promise<void> {
  const { bundle } = await import("@remotion/bundler");
  const { renderMedia, renderStill, selectComposition } = await import(
    "@remotion/renderer"
  );

  const entryPoint = path.join(__dirname, "../src/remotion/index.ts");

  onProgress(0.01);

  const bundled = await bundle({
    entryPoint,
    onProgress: (p: number) => onProgress(p * 0.3),
  });

  const inputProps = { projectData: config.projectData };

  const composition = await selectComposition({
    serveUrl: bundled,
    id: "DynamicReel",
    inputProps,
  });

  if (config.format === "png") {
    await renderStill({
      composition,
      serveUrl: bundled,
      output: config.outputPath,
      inputProps,
    });
    onProgress(1);
  } else {
    const codecMap: Record<string, string> = {
      mp4: "h264",
      gif: "gif",
      webm: "vp8",
    };

    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: codecMap[config.format] as any,
      outputLocation: config.outputPath,
      inputProps,
      crf: config.format === "gif" ? undefined : config.quality,
      onProgress: ({ progress }: { progress: number }) =>
        onProgress(0.3 + progress * 0.7),
    });
  }

  onProgress(1);
}
