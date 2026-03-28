#!/usr/bin/env node
'use strict';
/**
 * PM2 launcher for apps/learn-physics (learn-physics.iiskills.in — port 3010).
 *
 * Committed to git so it survives automated re-deploys.
 * Delegates to the Next.js standalone server.js produced by `next build`.
 */
require('./.next/standalone/server.js');
