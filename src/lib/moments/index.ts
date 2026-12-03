import type { MomentDef } from './kit';
import { SET_A } from './set-a';
import { SET_B } from './set-b';
import { SET_C } from './set-c';

export { Moment, MomentCard } from './kit';
export type { MomentDef, MomentProps, MomentCardProps, DrawState, MomentMode } from './kit';
export * from './set-a';
export * from './set-b';
export * from './set-c';

/** All 36 moments in grid order. */
export const MOMENTS: MomentDef[] = [...SET_A, ...SET_B, ...SET_C];
export const momentById = (id: string) => MOMENTS.find((m) => m.id === id);
