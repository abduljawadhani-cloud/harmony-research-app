#!/usr/bin/env node
/**
 * Complete Backup Script
 * 
 * This script performs a complete backup of:
 * 1. Database (MySQL dump)
 * 2. Uploaded files (S3 images)
 * 3. Source code
 * 4. Environment configuration
 * 
 * Usage:
 *   node scripts/backup-all.mjs
 * 
 * The backup will be saved in the backups/ directory with a timestamp.
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { mkdir, writeFile, copyFile, readdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');

// Generate timestamp
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const backupRootDir = path.join(projectRoot, 'backups', `complete-${timestamp}`);

console.log('🚀 Starting complete backup...');
console.log(`📁 Backup location: ${backupRootDir}\n`);

try {
  // Create backup directory structure
  await mkdir(backupRootDir, { recursive: true });
  await mkdir(path.join(backupRootDir, 'database'), { recursive: true });
  await mkdir(path.join(backupRootDir, 'files'), { recursive: true });
  await mkdir(path.join(backupRootDir, 'code'), { recursive: true });
  await mkdir(path.join(backupRootDir, 'config'), { recursive: true });

  // 1. Backup Database
  console.log('1️⃣  Backing up database...');
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    console.warn('⚠️  DATABASE_URL not set, skipping database backup');
  } else {
    const urlMatch = DATABASE_URL.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
    if (urlMatch) {
      const [, username, password, host, port, database] = urlMatch;
      const dbBackupFile = path.join(backupRootDir, 'database', `database-${timestamp}.sql`);
      
      const command = `mysqldump -h ${host} -P ${port} -u ${username} -p${password} ${database} > "${dbBackupFile}"`;
      await execAsync(command);
      
      const { stdout } = await execAsync(`du -h "${dbBackupFile}"`);
      const fileSize = stdout.split('\t')[0];
      console.log(`   ✅ Database backup completed (${fileSize})`);
    } else {
      console.warn('   ⚠️  Invalid DATABASE_URL format');
    }
  }

  // 2. Backup Files (run the backup-files script)
  console.log('\n2️⃣  Backing up uploaded files...');
  try {
    const { stdout, stderr } = await execAsync(`node "${path.join(__dirname, 'backup-files.mjs')}"`);
    
    // Move files backup to our complete backup directory
    const filesBackupDir = path.join(projectRoot, 'backups', 'files');
    if (existsSync(filesBackupDir)) {
      const dirs = await readdir(filesBackupDir);
      const latestDir = dirs.sort().reverse()[0];
      if (latestDir) {
        await execAsync(`cp -r "${path.join(filesBackupDir, latestDir)}" "${path.join(backupRootDir, 'files', 'images')}"`);
        console.log('   ✅ Files backup completed');
      }
    }
  } catch (error) {
    console.warn('   ⚠️  Files backup failed:', error.message);
  }

  // 3. Backup Source Code (important directories only)
  console.log('\n3️⃣  Backing up source code...');
  const dirsToBackup = ['server', 'client', 'drizzle', 'shared', 'storage', 'scripts'];
  const filesToBackup = ['package.json', 'tsconfig.json', 'vite.config.ts', 'vitest.config.ts'];
  
  for (const dir of dirsToBackup) {
    const sourcePath = path.join(projectRoot, dir);
    const destPath = path.join(backupRootDir, 'code', dir);
    if (existsSync(sourcePath)) {
      await execAsync(`cp -r "${sourcePath}" "${destPath}"`);
    }
  }
  
  for (const file of filesToBackup) {
    const sourcePath = path.join(projectRoot, file);
    const destPath = path.join(backupRootDir, 'code', file);
    if (existsSync(sourcePath)) {
      await copyFile(sourcePath, destPath);
    }
  }
  console.log('   ✅ Source code backup completed');

  // 4. Backup Configuration (without sensitive data)
  console.log('\n4️⃣  Backing up configuration...');
  const configInfo = {
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform,
    environment: {
      note: 'Environment variables are NOT included for security reasons.',
      instruction: 'You need to manually save your .env file or secrets from Manus Settings.',
    },
    databaseUrl: DATABASE_URL ? 'SET (hidden for security)' : 'NOT SET',
    backupContents: {
      database: 'MySQL dump file',
      files: 'All uploaded images from S3',
      code: 'Complete source code',
      config: 'This configuration file',
    },
  };
  
  await writeFile(
    path.join(backupRootDir, 'config', 'backup-info.json'),
    JSON.stringify(configInfo, null, 2)
  );
  console.log('   ✅ Configuration backup completed');

  // Create README for the backup
  const readmeContent = `# Complete Backup - ${timestamp}

## Contents

- **database/**: MySQL database dump
- **files/**: All uploaded images (tracking cards and lab results)
- **code/**: Complete source code
- **config/**: Backup configuration and metadata

## Restoration Instructions

### 1. Restore Database

\`\`\`bash
mysql -h [host] -u [username] -p [database_name] < database/database-${timestamp}.sql
\`\`\`

### 2. Restore Files

Copy the files from \`files/images/\` to your S3 bucket or local storage.

### 3. Restore Code

Copy the contents of \`code/\` to your project directory and run:

\`\`\`bash
pnpm install
pnpm db:push
pnpm build
\`\`\`

### 4. Configure Environment

Set up your \`.env\` file with the required environment variables.
Refer to DEPLOYMENT_GUIDE.md for details.

## Important Notes

- Environment variables (.env) are NOT included for security
- You must manually save and restore your .env file
- Test the restoration in a development environment first

## Backup Date

${new Date().toLocaleString('ar-LY', { timeZone: 'Africa/Tripoli' })}

---

Created by Medical Research App Backup System
`;

  await writeFile(path.join(backupRootDir, 'README.md'), readmeContent);

  // Calculate total backup size
  const { stdout: sizeOutput } = await execAsync(`du -sh "${backupRootDir}"`);
  const totalSize = sizeOutput.split('\t')[0];

  console.log('\n' + '='.repeat(50));
  console.log('✅ Complete backup finished successfully!');
  console.log('='.repeat(50));
  console.log(`📦 Backup location: ${backupRootDir}`);
  console.log(`📊 Total size: ${totalSize}`);
  console.log(`📄 README: ${path.join(backupRootDir, 'README.md')}`);
  console.log('\n💡 Tip: Copy this backup to a safe location (external drive, cloud storage, etc.)');
  console.log('='.repeat(50));

} catch (error) {
  console.error('\n❌ Backup failed:', error.message);
  console.error(error.stack);
  process.exit(1);
}

process.exit(0);
