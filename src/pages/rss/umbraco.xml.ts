/**
 * /rss/umbraco.xml: current Umbraco and xStatic articles only, for the Umbraco Community blog directory
 * and UMB.FYI. Rules in src/lib/feeds.ts.
 */
import type { APIRoute } from 'astro';
import { rssResponse } from '../../lib/feeds';

export const GET: APIRoute = () => rssResponse('umbraco');
