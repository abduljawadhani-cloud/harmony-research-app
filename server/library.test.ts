import { describe, it, expect, beforeAll } from 'vitest';
import { appRouter } from './routers';
import * as db from './db';

describe('Medical Library System', () => {
  let testUserId: number;
  let adminUserId: number;
  let testPaperId: number;

  beforeAll(async () => {
    testUserId = 999999;
    adminUserId = 888888;
  });

  describe('Library access for authenticated users', () => {
    it('should allow authenticated user to get all papers', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      const papers = await caller.library.getAll();
      expect(Array.isArray(papers)).toBe(true);
    });

    it('should allow search in papers', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      const results = await caller.library.search({ query: 'test' });
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('Admin library management', () => {
    it('should not allow non-admin to create paper', async () => {
      const userCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      await expect(
        userCaller.libraryAdmin.create({
          title: 'Test Paper',
          description: 'Test Description',
          specialty: 'طب الأطفال',
          pdfBase64: Buffer.from('test pdf content').toString('base64'),
          fileName: 'test.pdf',
        })
      ).rejects.toThrow('غير مصرح للوصول');
    });

    it('should allow admin to create paper', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: adminUserId, openId: 'admin-openid', role: 'admin' },
      });

      const uniqueTitle = `Test Paper ${Date.now()}`;
      const paper = await adminCaller.libraryAdmin.create({
        title: uniqueTitle,
        description: 'Test Description for medical research',
        specialty: 'طب الأطفال',
        pdfBase64: Buffer.from('test pdf content').toString('base64'),
        fileName: 'test.pdf',
      });

      expect(paper.title).toBe(uniqueTitle);
      expect(paper.specialty).toBe('طب الأطفال');
      expect(paper.pdfUrl).toBeTruthy();
      testPaperId = paper.id;
    });

    it('should allow admin to delete paper', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: adminUserId, openId: 'admin-openid', role: 'admin' },
      });

      // Create a paper to delete
      const uniqueTitle = `Paper to Delete ${Date.now()}`;
      const paper = await adminCaller.libraryAdmin.create({
        title: uniqueTitle,
        description: 'This will be deleted',
        specialty: 'الجراحة',
        pdfBase64: Buffer.from('test pdf content').toString('base64'),
        fileName: 'test.pdf',
      });

      // Delete it
      const result = await adminCaller.libraryAdmin.delete({ id: paper.id });
      expect(result.success).toBe(true);

      // Verify it's deleted
      const deletedPaper = await db.getResearchPaperById(paper.id);
      expect(deletedPaper).toBeNull();
    });

    it('should not allow non-admin to delete paper', async () => {
      const userCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      await expect(
        userCaller.libraryAdmin.delete({ id: testPaperId })
      ).rejects.toThrow('غير مصرح للوصول');
    });
  });

  describe('Filter and search functionality', () => {
    it('should filter papers by specialty', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      const papers = await caller.library.getBySpecialty({ specialty: 'طب الأطفال' });
      expect(Array.isArray(papers)).toBe(true);
      papers.forEach(paper => {
        expect(paper.specialty).toBe('طب الأطفال');
      });
    });

    it('should return paper by id', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      if (testPaperId) {
        const paper = await caller.library.getById({ id: testPaperId });
        expect(paper).toBeTruthy();
        if (paper) {
          expect(paper.id).toBe(testPaperId);
        }
      }
    });
  });
});
