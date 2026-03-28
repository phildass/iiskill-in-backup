#!/usr/bin/env node
'use strict';
/**
 * PM2 launcher for apps/main (iiskills.in — port 3000).
 *
 * This file is committed to git so it survives automated re-deploys.
 * It simply delegates to the Next.js standalone server.js produced by
 * `next build` (output: 'standalone').  The standalone entry is a
 * build artefact (.gitignored) but this launcher is not, which means
 * PM2's `script` path always resolves even between builds.
 *
 * If the standalone build is missing, Node.js will throw a clear
 * MODULE_NOT_FOUND error rather than the confusing "script not found"
 * PM2 error, making the root cause immediately obvious in the PM2 logs.
 */
require('./.next/standalone/server.js');
