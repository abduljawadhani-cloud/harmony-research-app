#!/usr/bin/env node
/**
 * Database Backup Script
 * 
 * This script creates a backup of the MySQL database and saves it locally.
 * It can be run manually or scheduled via cron.
 * 
 * Usage:
 *   node scripts/backup-database.mjs
 * 
 * Environment Variables Required:
 *   DATABASE_URL - MySQL connection string
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse DATABASE_URL
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is not set');
  process.exit(1);
}

// Parse connection string
// Format: mysql://username:password@host:port/database
const urlMatch = DATABASE_URL.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
if (!urlMatch) {
  console.error('❌ Invalid DATABASE_URL format');
  process.exit(1);
}

const [, username, password, host, port, database] = urlMatch;

// Create backup directory
const backupDir = path.join(__dirname, '..', 'backups', 'database');
if (!existsSync(backupDir)) {
  await mkdir(backupDir, { recursive: true });
}

// Generate backup filename with timestamp
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const backupFile = path.join(backupDir, `backup-${timestamp}.sql`);

console.log('🔄 Starting database backup...');
console.log(`📁 Backup location: ${backupFile}`);

try {
  // Run mysqldump command
  const command = `mysqldump -h ${host} -P ${port} -u ${username} -p${password} ${database} > "${backupFile}"`;
  
  await execAsync(command);
  
  console.log('✅ Database backup completed successfully!');
  console.log(`📦 Backup file: ${backupFile}`);
  
  // Get file size
  const { stdout } = await execAsync(`du -h "${backupFile}"`);
  const fileSize = stdout.split('\t')[0];
  console.log(`📊 Backup size: ${fileSize}`);
  
} catch (error) {
  console.error('❌ Backup failed:', error.message);
  process.exit(1);
}
