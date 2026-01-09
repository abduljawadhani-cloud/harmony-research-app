#!/usr/bin/env node
/**
 * S3 Files Backup Script
 * 
 * This script downloads all uploaded files (images) from S3 storage
 * and saves them locally for backup purposes.
 * 
 * Usage:
 *   node scripts/backup-files.mjs
 * 
 * Note: This requires S3 credentials to be configured in the environment.
 * On Manus, S3 is pre-configured. For self-hosting, you need to set up S3 credentials.
 */

import { db } from '../server/db.ts';
import { cases } from '../drizzle/schema.ts';
import { mkdir, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Create backup directory
const backupDir = path.join(__dirname, '..', 'backups', 'files');
if (!existsSync(backupDir)) {
  await mkdir(backupDir, { recursive: true });
}

// Generate timestamp for this backup session
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const sessionDir = path.join(backupDir, timestamp);
await mkdir(sessionDir, { recursive: true });

console.log('🔄 Starting files backup...');
console.log(`📁 Backup location: ${sessionDir}`);

try {
  // Get all cases with their image URLs
  const allCases = await db.select({
    id: cases.id,
    trackingCardImage: cases.trackingCardImage,
    labResultsImage: cases.labResultsImage,
  }).from(cases);

  console.log(`📊 Found ${allCases.length} cases to backup`);

  let successCount = 0;
  let failCount = 0;

  // Download each image
  for (const caseData of allCases) {
    try {
      // Download tracking card image
      if (caseData.trackingCardImage) {
        const trackingResponse = await fetch(caseData.trackingCardImage);
        if (trackingResponse.ok) {
          const buffer = Buffer.from(await trackingResponse.arrayBuffer());
          const filename = `case-${caseData.id}-tracking.jpg`;
          await writeFile(path.join(sessionDir, filename), buffer);
          successCount++;
        } else {
          console.warn(`⚠️  Failed to download tracking image for case ${caseData.id}`);
          failCount++;
        }
      }

      // Download lab results image
      if (caseData.labResultsImage) {
        const labResponse = await fetch(caseData.labResultsImage);
        if (labResponse.ok) {
          const buffer = Buffer.from(await labResponse.arrayBuffer());
          const filename = `case-${caseData.id}-lab.jpg`;
          await writeFile(path.join(sessionDir, filename), buffer);
          successCount++;
        } else {
          console.warn(`⚠️  Failed to download lab image for case ${caseData.id}`);
          failCount++;
        }
      }

      // Show progress every 10 cases
      if (caseData.id % 10 === 0) {
        console.log(`📥 Progress: ${caseData.id}/${allCases.length} cases processed`);
      }

    } catch (error) {
      console.error(`❌ Error backing up case ${caseData.id}:`, error.message);
      failCount++;
    }
  }

  console.log('\n✅ Files backup completed!');
  console.log(`📦 Backup location: ${sessionDir}`);
  console.log(`✅ Successfully backed up: ${successCount} files`);
  if (failCount > 0) {
    console.log(`⚠️  Failed: ${failCount} files`);
  }

  // Create a manifest file
  const manifest = {
    timestamp: new Date().toISOString(),
    totalCases: allCases.length,
    successCount,
    failCount,
    backupLocation: sessionDir,
  };

  await writeFile(
    path.join(sessionDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log('📄 Manifest file created: manifest.json');

} catch (error) {
  console.error('❌ Backup failed:', error.message);
  process.exit(1);
}

process.exit(0);
