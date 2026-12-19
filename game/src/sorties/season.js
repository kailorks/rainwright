// The season, in order.
import { firstRain } from './01-first-rain.js';
import { twoThirsts } from './02-two-thirsts.js';
import { fogOnTheLedge } from './03-fog-on-the-ledge.js';
import { fillTheTank } from './04-fill-the-tank.js';
import { hailbreakers } from './05-hailbreakers.js';
import { fireOnTheRidge } from './06-fire-on-the-ridge.js';
import { weddingAtNoon } from './07-wedding-at-noon.js';
import { snowForSpring } from './08-snow-for-spring.js';
import { aheadOfTheDust } from './09-ahead-of-the-dust.js';
import { oneCloudTwoVillages } from './10-one-cloud-two-villages.js';
import { deadStick } from './11-dead-stick.js';
import { theLongRain } from './12-the-long-rain.js';

export const SEASON = [firstRain, twoThirsts, fogOnTheLedge, fillTheTank, hailbreakers, fireOnTheRidge, weddingAtNoon, snowForSpring, aheadOfTheDust, oneCloudTwoVillages, deadStick, theLongRain];
export const STAGES = SEASON.reduce((a, s) => a + s.stages.length, 0);
