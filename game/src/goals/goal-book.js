// Every kind of job a sortie can ask for, by name.
import { beatTheClock, flySober, keepFuel, sowClean, stayWhole } from './bonus-goals.js';
import { breakHail } from './break-the-hail.js';
import { douse } from './drown-the-fire.js';
import { fillLake } from './fill-the-lake.js';
import { green } from './green-the-field.js';
import { keepDry } from './keep-them-dry.js';
import { land } from './land-her.js';
import { liftFog } from './lift-the-fog.js';
import { rings } from './thread-the-rings.js';
import { snow } from './lay-the-snow.js';
import { takeoff } from './get-airborne.js';

export const GOALS = { takeoff, rings, green, liftFog, breakHail, douse, fillLake, keepDry, snow, land, whole: stayWhole, fuel: keepFuel, clean: sowClean, time: beatTheClock, sober: flySober };
export const readGoal = (g, s) => ({ ...GOALS[g.type].read(g, s), worth: g.worth });
export const whereTo = (g, s) => GOALS[g.type].where?.(g, s) ?? null;
