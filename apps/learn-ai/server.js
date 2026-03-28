#!/usr/bin/env node
'use strict';
/**
 * PM2 launcher for apps/learn-ai (learn-ai.iiskills.in — port 3002).
 *
 * Committed to git so it survives automated re-deploys.
 * Delegates to the Next.js standalone server.js produced by `next build`.
 */
require('./.next/standalone/server.js');
