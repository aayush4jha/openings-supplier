import { greenhouse } from "./greenhouse";
import { lever } from "./lever";
import { ashby } from "./ashby";
import type { SourceAdapter } from "./types";

export const adapters: Record<string, SourceAdapter> = {
  greenhouse,
  lever,
  ashby,
};

export type { RawJob, SourceAdapter } from "./types";
