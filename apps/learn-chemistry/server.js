#!/usr/bin/env node
'use strict';
/**
 * PM2 launcher for apps/learn-chemistry (learn-chemistry.iiskills.in — port 3005).
 *
 * Committed to git so it survives automated re-deploys.
 * Delegates to the Next.js standalone server.js produced by `next build`.
 */
require('./.next/standalone/server.js');
