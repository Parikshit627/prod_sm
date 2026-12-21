/**
 * Browser-side WebM -> MP4 (H.264/AAC) conversion using Mediabunny + WebCodecs.
 * Much faster and smaller than ffmpeg.wasm; only loaded on demand when a
 * recording needs conversion at download time.
 */
export async function convertToMp4(input: Blob, _inputName: string): Promise<Blob> {
  const {
    Input,
    Output,
    BlobSource,
    BufferTarget,
    Mp4OutputFormat,
    Conversion,
    ALL_FORMATS,
    Quality,
  } = await import('mediabunny');

  const source = new Input({
    source: new BlobSource(input),
    formats: ALL_FORMATS,
  });
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget(),
  });

  try {
    const conversion = await Conversion.init({
      input: source,
      output,
      copy: false,
      video: {
        codec: 'avc',
        quality: new Quality({ bitrate: 900_000 }),
      },
      audio: {
        codec: 'aac',
        quality: new Quality({ bitrate: 96_000 }),
      },
    });
    if (!conversion.isValid) {
      const reasons = conversion.discardedTracks
        .map((discarded) => `${discarded.track.type}:${discarded.reason}`)
        .join(', ');
      throw new Error(`Unable to convert recording to MP4 (${reasons || 'unsupported codecs'})`);
    }
    await conversion.execute();
    const buffer = output.target.buffer;
    if (!buffer) {
      throw new Error('MP4 conversion produced no output');
    }
    return new Blob([buffer], { type: 'video/mp4' });
  } finally {
    try {
      source.dispose();
    } catch {
      // ignore
    }
  }
}
