import { z } from 'zod';

export const WorldId = z.number().int().positive().brand<'WorldId'>();
export const TownId = z.number().int().positive().brand<'TownId'>();
export type WorldId = z.infer<typeof WorldId>;
export type TownId = z.infer<typeof TownId>;

export const BuildCommand = z.object({
  type: z.literal('build'),
  townId: TownId,
  building: z.string().min(1).max(64),
});

export const CancelBuildCommand = z.object({
  type: z.literal('cancelBuild'),
  townId: TownId,
  queueIndex: z.number().int().min(0).max(2),
});

export const SetLabourCommand = z.object({
  type: z.literal('setLabour'),
  townId: TownId,
  labourPermille: z.number().int().min(0).max(1000),
});

export const Command = z.discriminatedUnion('type', [BuildCommand, CancelBuildCommand, SetLabourCommand]);
export type Command = z.infer<typeof Command>;

export const IdempotencyKey = z.string().uuid();

export const CommandEnvelope = z.object({
  idempotencyKey: IdempotencyKey,
  command: Command,
});
export type CommandEnvelope = z.infer<typeof CommandEnvelope>;

export const CommandResponse = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), serverNow: z.number().int() }),
  z.object({ ok: z.literal(false), reason: z.string(), serverNow: z.number().int() }),
]);
export type CommandResponse = z.infer<typeof CommandResponse>;
