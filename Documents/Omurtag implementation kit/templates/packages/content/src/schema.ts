import { z } from 'zod';

const Id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'snake_case id');
const Milli = z.number().int().nonnegative(); // milli-units
const Cost = z.record(Id, Milli);

export const Resource = z.object({ id: Id, name: z.string(), baseCapacity: Milli });

export const BuildingLevel = z.object({
  cost: Cost,
  durationSec: z.number().int().positive(),
  produces: z.record(Id, Milli).default({}), // milli-units per hour
  capacity: z.record(Id, Milli).default({}),
});

export const Building = z.object({
  id: Id,
  name: z.string(),
  maxLevel: z.number().int().positive(),
  levels: z.array(BuildingLevel).min(1),
  requires: z.record(Id, z.number().int().positive()).default({}),
});

export const Unit = z.object({
  id: Id,
  name: z.string(),
  cost: Cost,
  trainSec: z.number().int().positive(),
  upkeepGoldPerHour: Milli,
  attack: z.number().int().nonnegative(),
  defence: z.number().int().nonnegative(),
  speed: z.number().int().positive(), // hexes per hour * 1000
  cargo: Milli.default(0),
});

export const World = z.object({
  hexRadiusPerTown: z.number().int().positive(),
  startingResources: z.record(Id, Milli),
  buildQueue: z.object({ active: z.number().int().positive(), queued: z.number().int().nonnegative() }),
  cancelRefundPermille: z.number().int().min(0).max(1000),
});

export const ContentSchema = z.object({
  resources: z.array(Resource),
  buildings: z.array(Building),
  units: z.array(Unit),
  world: World,
});
export type Content = z.infer<typeof ContentSchema>;

// Cross-reference checks Zod can't express structurally.
export function crossCheck(c: Content): string[] {
  const errors: string[] = [];
  const res = new Set(c.resources.map((r) => r.id));
  const bld = new Set(c.buildings.map((b) => b.id));
  const checkCost = (path: string, cost: Record<string, number>) => {
    for (const k of Object.keys(cost)) if (!res.has(k)) errors.push(`${path}.${k}: unknown resource`);
  };
  for (const b of c.buildings) {
    if (b.levels.length !== b.maxLevel) errors.push(`buildings.${b.id}: levels.length != maxLevel`);
    b.levels.forEach((l, i) => {
      checkCost(`buildings.${b.id}.levels[${i}].cost`, l.cost);
      checkCost(`buildings.${b.id}.levels[${i}].produces`, l.produces);
      checkCost(`buildings.${b.id}.levels[${i}].capacity`, l.capacity);
    });
    for (const r of Object.keys(b.requires)) if (!bld.has(r)) errors.push(`buildings.${b.id}.requires.${r}: unknown building`);
  }
  for (const u of c.units) checkCost(`units.${u.id}.cost`, u.cost);
  checkCost('world.startingResources', c.world.startingResources);
  return errors;
}
