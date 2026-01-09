import { describe, it, expect, beforeAll } from 'vitest';
import { appRouter } from './routers';
import * as db from './db';

describe('Doctor Verification System', () => {
  let testUserId: number;
  let testDoctorId: number;

  beforeAll(async () => {
    // Use a test user ID (assuming user exists from previous tests)
    testUserId = 999999;
  });

  describe('Three-tier verification logic', () => {
    it('should approve doctor with master key (133488)', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      const result = await caller.doctor.upsertProfile({
        name: 'د. أحمد محمد',
        specialty: 'طب الأطفال',
        city: 'طرابلس',
        licenseNumber: '133488',
      });

      expect(result.status).toBe('approved');
      testDoctorId = result.id;
    });

    it('should set pending status for unknown license number', async () => {
      const caller = appRouter.createCaller({
        user: { id: testUserId + 1, openId: 'test-openid-2', role: 'user' },
      });

      const result = await caller.doctor.upsertProfile({
        name: 'د. فاطمة علي',
        specialty: 'الطب الباطني',
        city: 'بنغازي',
        licenseNumber: '999999',
      });

      expect(result.status).toBe('pending');
    });

    it('should approve doctor if license exists in approved doctors database', async () => {
      // First, add doctor to approved database (admin only)
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      // Use unique license number with timestamp to avoid duplicates
      const uniqueLicense = `555${Date.now().toString().slice(-6)}`;
      await adminCaller.approvedDoctors.create({
        name: 'د. محمد خالد',
        specialty: 'الجراحة',
        licenseNumber: uniqueLicense,
      });

      // Now try to register with that license number
      const doctorCaller = appRouter.createCaller({
        user: { id: testUserId + 2, openId: 'test-openid-3', role: 'user' },
      });

      const result = await doctorCaller.doctor.upsertProfile({
        name: 'د. محمد خالد',
        specialty: 'الجراحة',
        city: 'مصراتة',
        licenseNumber: uniqueLicense,
      });

      expect(result.status).toBe('approved');
    });
  });

  describe('Approved doctors management (admin only)', () => {
    it('should allow admin to get all approved doctors', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      const approvedDoctors = await adminCaller.approvedDoctors.getAll();
      expect(Array.isArray(approvedDoctors)).toBe(true);
    });

    it('should not allow non-admin to access approved doctors', async () => {
      const userCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      await expect(userCaller.approvedDoctors.getAll()).rejects.toThrow('غير مصرح للوصول');
    });

    it('should allow admin to add approved doctor', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      const uniqueLicense = `777${Date.now().toString().slice(-6)}`;
      const result = await adminCaller.approvedDoctors.create({
        name: 'د. سارة أحمد',
        specialty: 'طب الأسنان',
        licenseNumber: uniqueLicense,
      });

      expect(result.licenseNumber).toBe(uniqueLicense);
    });

    it('should allow admin to delete approved doctor', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      // Create a doctor to delete
      const uniqueLicense = `888${Date.now().toString().slice(-6)}`;
      const created = await adminCaller.approvedDoctors.create({
        name: 'د. علي حسن',
        specialty: 'العيون',
        licenseNumber: uniqueLicense,
      });

      // Delete it
      const result = await adminCaller.approvedDoctors.delete({ id: created.id });
      expect(result.success).toBe(true);
    });
  });

  describe('Doctor approval management (admin only)', () => {
    it('should allow admin to get pending doctors', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      const pendingDoctors = await adminCaller.doctorApproval.getPending();
      expect(Array.isArray(pendingDoctors)).toBe(true);
    });

    it('should allow admin to approve a doctor', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      // Create a pending doctor first
      const doctorCaller = appRouter.createCaller({
        user: { id: testUserId + 10, openId: 'test-openid-10', role: 'user' },
      });

      const pendingDoctor = await doctorCaller.doctor.upsertProfile({
        name: 'د. ليلى محمود',
        specialty: 'النساء والتوليد',
        city: 'سبها',
        licenseNumber: '111111',
      });

      expect(pendingDoctor.status).toBe('pending');

      // Approve the doctor
      const result = await adminCaller.doctorApproval.approve({ doctorId: pendingDoctor.id });
      expect(result.success).toBe(true);

      // Verify status changed
      const updatedDoctor = await db.getDoctorById(pendingDoctor.id);
      expect(updatedDoctor?.status).toBe('approved');
    });

    it('should allow admin to reject a doctor', async () => {
      const adminCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'admin' },
      });

      // Create a pending doctor first
      const doctorCaller = appRouter.createCaller({
        user: { id: testUserId + 11, openId: 'test-openid-11', role: 'user' },
      });

      const pendingDoctor = await doctorCaller.doctor.upsertProfile({
        name: 'د. عمر يوسف',
        specialty: 'الأنف والأذن والحنجرة',
        city: 'الزاوية',
        licenseNumber: '222222',
      });

      expect(pendingDoctor.status).toBe('pending');

      // Reject the doctor
      const result = await adminCaller.doctorApproval.reject({ doctorId: pendingDoctor.id });
      expect(result.success).toBe(true);

      // Verify status changed
      const updatedDoctor = await db.getDoctorById(pendingDoctor.id);
      expect(updatedDoctor?.status).toBe('rejected');
    });

    it('should not allow non-admin to approve doctors', async () => {
      const userCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      await expect(
        userCaller.doctorApproval.approve({ doctorId: 1 })
      ).rejects.toThrow('غير مصرح للوصول');
    });
  });

  describe('Access control for non-approved doctors', () => {
    it('should allow approved doctors to access features', async () => {
      const approvedCaller = appRouter.createCaller({
        user: { id: testUserId, openId: 'test-openid', role: 'user' },
      });

      const doctor = await approvedCaller.doctor.getProfile();
      expect(doctor?.status).toBe('approved');
    });

    it('should show pending status for non-approved doctors', async () => {
      const pendingCaller = appRouter.createCaller({
        user: { id: testUserId + 1, openId: 'test-openid-2', role: 'user' },
      });

      const doctor = await pendingCaller.doctor.getProfile();
      expect(doctor?.status).toBe('pending');
    });
  });
});
