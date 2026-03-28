#!/usr/bin/env node
'use strict';
/**
 * PM2 launcher for apps/learn-developer (learn-developer.iiskills.in — port 3006).
 *
 * Committed to git so it survives automated re-deploys.
 * Delegates to the Next.js standalone server.js produced by `next build`.
 */
require('./.next/standalone/server.js');
