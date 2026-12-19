import { wagtail } from './wagtail.js';
import { bellwether } from './bellwether.js';
import { stormlark } from './stormlark.js';

export const AIRCRAFT = [wagtail, bellwether, stormlark];
export const craftCalled = (id) => AIRCRAFT.find((a) => a.id === id) ?? wagtail;
