import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { sendEmail, emailTemplates } from "./_core/email";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  doctor: router({
    // Get current doctor profile
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return await db.getDoctorByUserId(ctx.user.id);
    }),

    // Create or update doctor profile
    upsertProfile: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        specialty: z.string().min(1),
        city: z.string().min(1),
        licenseNumber: z.string().optional(), // Made optional
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getDoctorByUserId(ctx.user.id);
        
        // All doctors are auto-approved now - simplified registration
        const status: "approved" = "approved";
        
        if (existing) {
          await db.updateDoctor(existing.id, { ...input, licenseNumber: input.licenseNumber || null, status });
          return await db.getDoctorByUserId(ctx.user.id);
        } else {
          const newDoctor = await db.createDoctor({
            userId: ctx.user.id,
            name: input.name,
            specialty: input.specialty,
            city: input.city,
            licenseNumber: input.licenseNumber || null,
            status,
          });
          
          return newDoctor;
        }
      }),

    // Get all doctors (admin only)
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getAllDoctors();
    }),

    // Delete a doctor (admin only)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }
        
        const dbInstance = await db.getDb();
        if (!dbInstance) {
          throw new Error("قاعدة البيانات غير متوفرة");
        }
        
        try {
          // Delete all success stories by this doctor (if any)
          try {
            await dbInstance.delete(db.successStories).where(db.eq(db.successStories.doctorId, input.id));
          } catch (e) {
            console.warn("Error deleting success stories:", e);
          }
          
          // Get all cases by this doctor
          const cases = await db.getCasesByDoctorId(input.id);
          
          // Delete all case images
          for (const c of cases) {
            try {
              await dbInstance.delete(db.caseImages).where(db.eq(db.caseImages.caseId, c.id));
            } catch (e) {
              console.warn(`Error deleting images for case ${c.id}:`, e);
            }
          }
          
          // Delete all cases
          await dbInstance.delete(db.cases).where(db.eq(db.cases.doctorId, input.id));
          
          // Delete the doctor
          await dbInstance.delete(db.doctors).where(db.eq(db.doctors.id, input.id));
          
          return { success: true };
        } catch (error) {
          console.error("Error deleting doctor:", error);
          throw new Error("حدث خطأ أثناء حذف الطبيب");
        }
      }),

    // Get current doctor statistics
    getMyStats: protectedProcedure.query(async ({ ctx }) => {
      const doctor = await db.getDoctorByUserId(ctx.user.id);
      if (!doctor) {
        return {
          totalCases: 0,
          avgHomocysteine: 0,
        };
      }

      const cases = await db.getCasesByDoctorId(doctor.id);
      const totalCases = cases.length;
      
      // Calculate average homocysteine level
      const casesWithHomocysteine = cases.filter(c => c.homocysteineLevel !== null && c.homocysteineLevel !== undefined);
      const avgHomocysteine = casesWithHomocysteine.length > 0
        ? casesWithHomocysteine.reduce((sum, c) => sum + (c.homocysteineLevel || 0), 0) / casesWithHomocysteine.length
        : 0;

      return {
        totalCases,
        avgHomocysteine: Math.round(avgHomocysteine * 10) / 10,
      };
    }),
  }),

  case: router({
    // Create new case with images
    create: protectedProcedure
      .input(z.object({
        patientName: z.string().min(1),
        patientPhone: z.string().min(1),
        patientAge: z.number().int().positive().optional(),
        patientGender: z.enum(["male", "female"]).optional(),
        qrCode: z.string().min(1),
        notes: z.string().optional(),
        homocysteineLevel: z.number().int().positive().optional(),
        trackingCardImage: z.object({
          data: z.string(), // base64
          mimeType: z.string(),
        }),
        labResultsImage: z.object({
          data: z.string(), // base64
          mimeType: z.string(),
        }),
      }))
      .mutation(async ({ ctx, input }) => {
        console.log('[case.create] START - userId:', ctx.user.id);
        
        // Get doctor profile
        const doctor = await db.getDoctorByUserId(ctx.user.id);
        console.log('[case.create] Doctor found:', { id: doctor?.id, name: doctor?.name, userId: ctx.user.id });
        
        if (!doctor) {
          console.error('[case.create] ERROR: No doctor profile found for userId:', ctx.user.id);
          throw new Error("يجب إنشاء ملف الطبيب أولاً");
        }

        // Create case
        const newCase = await db.createCase({
          doctorId: doctor.id,
          patientName: input.patientName,
          patientPhone: input.patientPhone,
          patientAge: input.patientAge,
          patientGender: input.patientGender,
          qrCode: input.qrCode,
          notes: input.notes,
          homocysteineLevel: input.homocysteineLevel,
        });
        console.log('[case.create] Case created in DB:', { caseId: newCase.id, doctorId: newCase.doctorId, patientName: newCase.patientName });

        // Upload tracking card image
        const trackingCardBuffer = Buffer.from(input.trackingCardImage.data, 'base64');
        const trackingCardKey = `cases/${newCase.id}/tracking-card-${nanoid()}.${input.trackingCardImage.mimeType.split('/')[1]}`;
        const trackingCardResult = await storagePut(
          trackingCardKey,
          trackingCardBuffer,
          input.trackingCardImage.mimeType
        );

        await db.createCaseImage({
          caseId: newCase.id,
          imageType: "tracking_card",
          imageUrl: trackingCardResult.url,
          fileKey: trackingCardKey,
        });

        // Upload lab results image
        const labResultsBuffer = Buffer.from(input.labResultsImage.data, 'base64');
        const labResultsKey = `cases/${newCase.id}/lab-results-${nanoid()}.${input.labResultsImage.mimeType.split('/')[1]}`;
        const labResultsResult = await storagePut(
          labResultsKey,
          labResultsBuffer,
          input.labResultsImage.mimeType
        );

        await db.createCaseImage({
          caseId: newCase.id,
          imageType: "lab_results",
          imageUrl: labResultsResult.url,
          fileKey: labResultsKey,
        });
        
        // Send notification to admin about new case
        const adminEmail = process.env.OWNER_EMAIL || "admin@medical-research.ly";
        const emailContent = emailTemplates.newCaseAdded(
          doctor.name,
          input.patientName,
          doctor.city,
          input.homocysteineLevel || 0
        );
        await sendEmail({
          to: adminEmail,
          subject: emailContent.subject,
          html: emailContent.html,
        });

        console.log('[case.create] SUCCESS - Returning case:', { id: newCase.id, doctorId: newCase.doctorId });
        return newCase;
      }),

    // Get all cases (admin only)
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح لك بالوصول");
      }

      const allCases = await db.getAllCases();
      
      // Get doctor and images for each case
      const casesWithDetails = await Promise.all(
        allCases.map(async (c) => {
          const images = await db.getCaseImages(c.id);
          
          // Find doctor by doctorId
          const doctorInfo = await db.getDoctorById(c.doctorId);

          return {
            ...c,
            images,
            doctor: doctorInfo,
          };
        })
      );

      return casesWithDetails;
    }),

    // Get cases for current doctor
    getMyCases: protectedProcedure.query(async ({ ctx }) => {
      console.log('[getMyCases] START - userId:', ctx.user.id);
      
      const doctor = await db.getDoctorByUserId(ctx.user.id);
      console.log('[getMyCases] Doctor found:', { id: doctor?.id, name: doctor?.name, userId: ctx.user.id });
      
      if (!doctor) {
        console.warn('[getMyCases] No doctor profile found for userId:', ctx.user.id);
        return [];
      }

      const myCases = await db.getCasesByDoctorId(doctor.id);
      console.log('[getMyCases] Cases found:', { doctorId: doctor.id, count: myCases.length, caseIds: myCases.map(c => c.id) });
      
      const casesWithImages = await Promise.all(
        myCases.map(async (c) => {
          const images = await db.getCaseImages(c.id);
          return {
            ...c,
            images,
          };
        })
      );

      console.log('[getMyCases] SUCCESS - Returning cases:', { count: casesWithImages.length });
      return casesWithImages;
    }),

    // Get single case details
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const caseData = await db.getCaseById(input.id);
        if (!caseData) return null;

        const images = await db.getCaseImages(input.id);
        
        // Get doctor info
        const doctorInfo = await db.getDoctorById(caseData.doctorId);

        return {
          ...caseData,
          images,
          doctor: doctorInfo,
        };
      }),
  }),

  // QR Code verification
  qr: router({
    verify: protectedProcedure
      .input(z.object({ qrCode: z.string().min(1) }))
      .query(async ({ input }) => {
        return await db.checkQRCode(input.qrCode);
      }),
  }),

  // Approved doctors management (admin only)
  approvedDoctors: router({
    // Get all approved doctors
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getAllApprovedDoctors();
    }),

    // Add new approved doctor
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        specialty: z.string().min(1),
        licenseNumber: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("غير مصرح للوصول");
        }
        return await db.createApprovedDoctor(input);
      }),

    // Update approved doctor
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1),
        specialty: z.string().min(1),
        licenseNumber: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("غير مصرح للوصول");
        }
        const { id, ...data } = input;
        await db.updateApprovedDoctor(id, data);
        return { success: true };
      }),

    // Delete approved doctor
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("غير مصرح للوصول");
        }
        await db.deleteApprovedDoctor(input.id);
        return { success: true };
      }),
  }),

  // Doctor approval management (admin only)
  doctorApproval: router({
    // Get all pending doctors
    getPending: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getPendingDoctors();
    }),

    // Get all doctors (any status)
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getAllDoctors();
    }),

    // Approve a doctor
    approve: protectedProcedure
      .input(z.object({ doctorId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("غير مصرح للوصول");
        }
        await db.approveDoctorById(input.doctorId);
        
        // Get doctor info to send activation email
        const doctor = await db.getDoctorById(input.doctorId);
        if (doctor) {
          // TODO: Get doctor's email from user profile
          // For now, we'll log that the email would be sent
          const emailContent = emailTemplates.doctorActivated(
            doctor.name,
            doctor.licenseNumber || "غير محدد"
          );
          // await sendEmail({
          //   to: doctor.email,
          //   subject: emailContent.subject,
          //   html: emailContent.html,
          // });
          console.log(`📧 Activation email would be sent to ${doctor.name}`);
        }
        
        return { success: true };
      }),

    // Reject a doctor
    reject: protectedProcedure
      .input(z.object({ doctorId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("غير مصرح للوصول");
        }
        await db.rejectDoctorById(input.doctorId);
        return { success: true };
      }),
  }),

  // Admin operations
  admin: router({
    // Export all cases to Excel format
    exportCases: protectedProcedure.query(async ({ ctx }) => {
      // Check if user is admin
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح للوصول");
      }

      const allCases = await db.getAllCases();
      
      const exportData = await Promise.all(
        allCases.map(async (c) => {
          const doctor = await db.getDoctorById(c.doctorId);
          const images = await db.getCaseImages(c.id);
          
          const trackingCardImage = images.find(img => img.imageType === 'tracking_card');
          const labResultsImage = images.find(img => img.imageType === 'lab_results');

          return {
            id: c.id,
            patientName: c.patientName,
            patientPhone: c.patientPhone,
            patientAge: c.patientAge || 'غير محدد',
            patientGender: c.patientGender === 'male' ? 'ذكر' : c.patientGender === 'female' ? 'أنثى' : 'غير محدد',
            qrCode: c.qrCode,
            notes: c.notes || '',
            doctorName: doctor?.name || 'غير متوفر',
            doctorSpecialty: doctor?.specialty || 'غير متوفر',
            doctorCity: doctor?.city || 'غير متوفر',
            trackingCardImageUrl: trackingCardImage?.imageUrl || '',
            labResultsImageUrl: labResultsImage?.imageUrl || '',
            createdAt: c.createdAt.toISOString(),
          };
        })
      );

      return exportData;
    }),
  }),

  // Research Library routers
  library: router({
    // Get all research papers (public for all authenticated users)
    getAll: protectedProcedure.query(async () => {
      return await db.getAllResearchPapers();
    }),

    // Get research papers by specialty
    getBySpecialty: protectedProcedure
      .input(z.object({ specialty: z.string() }))
      .query(async ({ input }) => {
        return await db.getResearchPapersBySpecialty(input.specialty);
      }),

    // Search research papers
    search: protectedProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchResearchPapers(input.query);
      }),

    // Get single research paper
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getResearchPaperById(input.id);
      }),
  }),

  // Admin-only library management
  libraryAdmin: router({
    // Create research paper (admin only)
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        specialty: z.string().min(1),
        pdfBase64: z.string(), // Base64 encoded PDF
        fileName: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user is admin
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }

        // Decode base64 and upload to S3
        const pdfBuffer = Buffer.from(input.pdfBase64, 'base64');
        const fileKey = `research-papers/${nanoid()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, pdfBuffer, 'application/pdf');

        // Create database entry
        return await db.createResearchPaper({
          title: input.title,
          description: input.description,
          specialty: input.specialty,
          pdfUrl: url,
          fileKey: fileKey,
          uploadedBy: ctx.user.id,
        });
      }),

    // Delete research paper (admin only)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }

        await db.deleteResearchPaper(input.id);
        return { success: true };
      }),

    // Update research paper (admin only)
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().min(1).optional(),
        specialty: z.string().min(1).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }

        const { id, ...updateData } = input;
        await db.updateResearchPaper(id, updateData);
        return { success: true };
      }),
  }),

  // Statistics and Analytics (admin only)
  statistics: router({
    // Get cases by city for heat map
    getCasesByCity: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getCasesByCity();
    }),

    // Get executive summary
    getExecutiveSummary: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getExecutiveSummary();
    }),

    // Get cases over time
    getCasesOverTime: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getCasesOverTime();
    }),
    
    // Get doctor's personal statistics
    getMyStatistics: protectedProcedure.query(async ({ ctx }) => {
      const doctor = await db.getDoctorByUserId(ctx.user.id);
      if (!doctor) {
        throw new Error("يجب إنشاء ملف الطبيب أولاً");
      }
      
      return await db.getDoctorStatistics(doctor.id);
    }),
    
    // Get national averages for comparison
    getNationalAverages: protectedProcedure.query(async () => {
      return await db.getNationalAverages();
    }),
  }),

  // Success Stories
  successStories: router({
    // Create a success story (doctors only)
    create: protectedProcedure
      .input(
        z.object({
          caseId: z.number(),
          followUpMonths: z.number().min(3).max(6),
          improvementStatus: z.enum(["significant", "moderate", "minimal", "none"]),
          homocysteineAfter: z.string().optional(),
          symptomsImprovement: z.string().min(1),
          treatmentAdjustments: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify the case belongs to this doctor
        const caseData = await db.getCaseById(input.caseId);
        if (!caseData || caseData.doctorId !== ctx.user.id) {
          throw new Error("غير مصرح للوصول");
        }

        return await db.createSuccessStory({
          ...input,
          doctorId: ctx.user.id,
        });
      }),

    // Get success stories for a case
    getByCaseId: protectedProcedure
      .input(z.object({ caseId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSuccessStoriesByCaseId(input.caseId);
      }),

    // Get all success stories (admin only)
    getAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("غير مصرح للوصول");
      }
      return await db.getAllSuccessStories();
    }),

    // Delete a success story (admin only)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }
        await db.deleteSuccessStory(input.id);
        return { success: true };
      }),
  }),

  // Educational Videos
  video: router({
    // Get all videos (authenticated users)
    getAll: protectedProcedure.query(async () => {
      return await db.getAllVideos();
    }),

    // Get videos by category
    getByCategory: protectedProcedure
      .input(z.object({ category: z.enum(["basics", "diagnosis", "treatment", "research"]) }))
      .query(async ({ input }) => {
        return await db.getVideosByCategory(input.category);
      }),

    // Create video (admin only)
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        youtubeUrl: z.string().url(),
        category: z.enum(["basics", "diagnosis", "treatment", "research"]),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }

        return await db.createVideo({
          ...input,
          uploadedBy: ctx.user.id,
        });
      }),

    // Delete video (admin only)
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("غير مصرح للوصول");
        }

        await db.deleteVideo(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
