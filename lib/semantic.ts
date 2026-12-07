/* CLIP on our own server, for semantic search ("blue sweaters" finds photos
   of blue sweaters even when the title says "cozy knit").

   The model is OpenAI's CLIP ViT-B/32, 8-bit quantised, run by
   transformers.js on onnxruntime-node: no API key, nothing leaves the
   server. The weights (~150 MB) download from Hugging Face on first use and
   are cached on disk (EMBED_CACHE_DIR, else transformers.js's default).
   The text and vision halves load lazily and separately: browsing only ever
   needs the text half, indexing photos only the vision half.

   No "server-only" import: scripts/semantic-eval.mjs runs this under plain
   Node. The app only imports it from server code (lib/data).

   transformers.js (and its native onnxruntime and sharp bindings) is loaded
   on first use, not when this module loads. lib/data imports this file and
   every page imports lib/data, so a library that can't load (as on the first
   deploy, when the build left out onnxruntime-common's CommonJS files) must
   fail one search, which then says so, not every page on the site. */
import type * as Transformers from "@huggingface/transformers";
import { normalize } from "./semanticRank";

export const EMBED_MODEL = "Xenova/clip-vit-base-patch32";
const DTYPE = "q8";

type T = typeof Transformers;
type TextHalf = { tokenizer: Awaited<ReturnType<T["AutoTokenizer"]["from_pretrained"]>>; model: Awaited<ReturnType<T["CLIPTextModelWithProjection"]["from_pretrained"]>> };
type VisionHalf = { processor: Awaited<ReturnType<T["AutoProcessor"]["from_pretrained"]>>; model: Awaited<ReturnType<T["CLIPVisionModelWithProjection"]["from_pretrained"]>> };

async function lib(): Promise<T> {
  const t = await import("@huggingface/transformers");
  if (process.env.EMBED_CACHE_DIR) t.env.cacheDir = process.env.EMBED_CACHE_DIR;
  return t;
}

// one copy per server process (dev reloads modules: keep it on globalThis)
const g = globalThis as unknown as { __trClipText?: Promise<TextHalf>; __trClipVision?: Promise<VisionHalf> };

function textHalf(): Promise<TextHalf> {
  g.__trClipText ??= (async () => {
    const { AutoTokenizer, CLIPTextModelWithProjection } = await lib();
    return {
      tokenizer: await AutoTokenizer.from_pretrained(EMBED_MODEL),
      model: await CLIPTextModelWithProjection.from_pretrained(EMBED_MODEL, { dtype: DTYPE }),
    };
  })().catch((e) => {
    g.__trClipText = undefined; // let the next search retry instead of caching the failure
    throw e;
  });
  return g.__trClipText;
}

function visionHalf(): Promise<VisionHalf> {
  g.__trClipVision ??= (async () => {
    const { AutoProcessor, CLIPVisionModelWithProjection } = await lib();
    return {
      processor: await AutoProcessor.from_pretrained(EMBED_MODEL),
      model: await CLIPVisionModelWithProjection.from_pretrained(EMBED_MODEL, { dtype: DTYPE }),
    };
  })().catch((e) => {
    g.__trClipVision = undefined;
    throw e;
  });
  return g.__trClipVision;
}

/* CLIP was trained on captions, so a bare query ("blue sweaters") scores
   better wrapped as one. */
export const caption = (query: string) => `a photo of ${query.trim()}`;

export async function embedText(query: string): Promise<Float32Array> {
  const { tokenizer, model } = await textHalf();
  const inputs = tokenizer([caption(query)], { padding: true, truncation: true });
  const { text_embeds } = await model(inputs);
  return normalize(text_embeds.data as Float32Array);
}

/* bytes of a JPEG/PNG/WebP photo */
export async function embedImage(bytes: ArrayBuffer | Blob): Promise<Float32Array> {
  const { processor, model } = await visionHalf();
  const { RawImage } = await lib();
  const image = await RawImage.read(bytes instanceof Blob ? bytes : new Blob([bytes]));
  const inputs = await processor(image);
  const { image_embeds } = await model(inputs);
  return normalize(image_embeds.data as Float32Array);
}
