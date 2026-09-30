import { z } from "zod";

export const ShotStatusSchema = z.enum(["present", "placeholder", "missing"]);
export type ShotStatus = z.infer<typeof ShotStatusSchema>;

export const ShotSchema = z.object({
  /** Filename under screenshots/, e.g. 01-isolated-workspace-scope.png */
  file: z.string().min(1),
  /** Where to capture: Studio path, URL, or API note */
  path: z.string().min(1),
  caption: z.string().min(1),
  status: ShotStatusSchema.default("missing"),
  /** Optional absolute or relative URL for automated capture */
  url: z.string().optional(),
  /** Optional CSS selector to wait for before capture */
  waitFor: z.string().optional(),
  /** Viewport width/height overrides */
  viewport: z
    .object({ width: z.number().int().positive(), height: z.number().int().positive() })
    .optional(),
});
export type Shot = z.infer<typeof ShotSchema>;

export const ShotListSchema = z.object({
  bookId: z.string().min(1),
  shots: z.array(ShotSchema),
});
export type ShotList = z.infer<typeof ShotListSchema>;
