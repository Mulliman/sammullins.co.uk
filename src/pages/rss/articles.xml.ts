/**
 * /rss/articles.xml: every listed article and note, archived ones included. Rules in src/lib/feeds.ts.
 */
import type { APIRoute } from 'astro';
import { rssResponse } from '../../lib/feeds';

export const GET: APIRoute = () => rssResponse('articles');
