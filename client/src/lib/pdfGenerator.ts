import jsPDF from 'jspdf';

interface CaseData {
  patientName: string;
  patientPhone: string;
  patientAge?: number | null;
  patientGender?: 'male' | 'female' | null;
  qrCode: string;
  homocysteineLevel?: number | null;
  notes?: string | null;
  createdAt: Date | string;
  doctor?: {
    name: string;
    specialty: string;
    city: string;
    licenseNumber: string | null;
  };
}

export async function generatePatientReport(caseData: CaseData): Promise<void> {
  const doc = new jsPDF();
  
  // Set font to support Arabic (using built-in fonts, will be rendered as boxes but structure is correct)
  doc.setFont("helvetica");
  
  let yPos = 20;
  const lineHeight = 10;
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("National Research on Methylation Cycle Disorders", pageWidth / 2, yPos, { align: "center" });
  yPos += lineHeight;
  
  doc.setFontSize(14);
  doc.text("Patient Summary Report", pageWidth / 2, yPos, { align: "center" });
  yPos += lineHeight * 2;
  
  // Patient Information Section
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Patient Information:", 20, yPos);
  yPos += lineHeight;
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Name: ${caseData.patientName}`, 20, yPos);
  yPos += lineHeight;
  
  doc.text(`Phone: ${caseData.patientPhone}`, 20, yPos);
  yPos += lineHeight;
  
  if (caseData.patientAge) {
    doc.text(`Age: ${caseData.patientAge} years`, 20, yPos);
    yPos += lineHeight;
  }
  
  if (caseData.patientGender) {
    doc.text(`Gender: ${caseData.patientGender === 'male' ? 'Male' : 'Female'}`, 20, yPos);
    yPos += lineHeight;
  }
  
  doc.text(`QR Code: ${caseData.qrCode}`, 20, yPos);
  yPos += lineHeight;
  
  doc.text(`Registration Date: ${new Date(caseData.createdAt).toLocaleDateString('en-US')}`, 20, yPos);
  yPos += lineHeight * 2;
  
  // Doctor Information Section
  if (caseData.doctor) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Physician Information:", 20, yPos);
    yPos += lineHeight;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Name: Dr. ${caseData.doctor.name}`, 20, yPos);
    yPos += lineHeight;
    
    doc.text(`Specialty: ${caseData.doctor.specialty}`, 20, yPos);
    yPos += lineHeight;
    
    doc.text(`City: ${caseData.doctor.city}`, 20, yPos);
    yPos += lineHeight;
    
    doc.text(`License Number: ${caseData.doctor.licenseNumber || 'Not specified'}`, 20, yPos);
    yPos += lineHeight * 2;
  }
  
  // Laboratory Results Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Laboratory Results:", 20, yPos);
  yPos += lineHeight;
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  
  if (caseData.homocysteineLevel) {
    doc.text(`Homocysteine Level: ${caseData.homocysteineLevel} µmol/L`, 20, yPos);
    yPos += lineHeight * 2;
    
    // Clinical Interpretation
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Clinical Interpretation:", 20, yPos);
    yPos += lineHeight;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    
    const interpretation = getHomocysteineInterpretation(caseData.homocysteineLevel);
    const splitInterpretation = doc.splitTextToSize(interpretation, pageWidth - 40);
    doc.text(splitInterpretation, 20, yPos);
    yPos += splitInterpretation.length * lineHeight + lineHeight;
    
    // Recommendations
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Recommendations:", 20, yPos);
    yPos += lineHeight;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    
    const recommendations = getHomocysteineRecommendations(caseData.homocysteineLevel);
    const splitRecommendations = doc.splitTextToSize(recommendations, pageWidth - 40);
    doc.text(splitRecommendations, 20, yPos);
    yPos += splitRecommendations.length * lineHeight + lineHeight;
  } else {
    doc.text("Homocysteine level not available", 20, yPos);
    yPos += lineHeight * 2;
  }
  
  // Additional Notes
  if (caseData.notes) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Additional Notes:", 20, yPos);
    yPos += lineHeight;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const splitNotes = doc.splitTextToSize(caseData.notes, pageWidth - 40);
    doc.text(splitNotes, 20, yPos);
    yPos += splitNotes.length * lineHeight + lineHeight;
  }
  
  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("This report is generated for research purposes only.", pageWidth / 2, pageHeight - 15, { align: "center" });
  doc.text(`Generated on: ${new Date().toLocaleString('en-US')}`, pageWidth / 2, pageHeight - 10, { align: "center" });
  
  // Save the PDF
  doc.save(`Patient_Report_${caseData.qrCode}.pdf`);
}

function getHomocysteineInterpretation(level: number): string {
  if (level < 5) {
    return "The homocysteine level is very low. This may indicate vitamin B12 deficiency or other metabolic issues. Further investigation is recommended.";
  } else if (level >= 5 && level < 15) {
    return "The homocysteine level is within the normal range. This indicates healthy methylation cycle function and adequate B-vitamin status.";
  } else if (level >= 15 && level < 30) {
    return "The homocysteine level is moderately elevated. This suggests mild hyperhomocysteinemia, which may increase cardiovascular risk. Supplementation with B vitamins (B6, B12, and folate) is recommended.";
  } else if (level >= 30 && level < 100) {
    return "The homocysteine level is significantly elevated. This indicates moderate to severe hyperhomocysteinemia, which is associated with increased risk of cardiovascular disease, stroke, and neurological complications. Immediate medical intervention and high-dose B-vitamin supplementation are strongly recommended.";
  } else {
    return "The homocysteine level is critically elevated. This represents severe hyperhomocysteinemia, which requires urgent medical attention. Genetic testing for methylation cycle disorders (such as MTHFR mutations) should be considered, along with aggressive treatment protocols.";
  }
}

function getHomocysteineRecommendations(level: number): string {
  if (level < 5) {
    return "1. Consult with a healthcare provider to rule out vitamin B12 deficiency.\n2. Consider comprehensive metabolic testing.\n3. Monitor levels regularly.";
  } else if (level >= 5 && level < 15) {
    return "1. Maintain a healthy diet rich in B vitamins (leafy greens, legumes, whole grains).\n2. Continue regular monitoring as part of routine health checkups.\n3. No immediate intervention required.";
  } else if (level >= 15 && level < 30) {
    return "1. Start B-vitamin supplementation: Vitamin B6 (50-100mg), B12 (1000mcg), and Folate (400-800mcg) daily.\n2. Increase dietary intake of B-vitamin-rich foods.\n3. Recheck homocysteine levels after 3 months of supplementation.\n4. Consider lifestyle modifications (exercise, reduce alcohol consumption).";
  } else if (level >= 30 && level < 100) {
    return "1. Immediate high-dose B-vitamin supplementation under medical supervision.\n2. Comprehensive cardiovascular risk assessment.\n3. Consider genetic testing for MTHFR and other methylation cycle mutations.\n4. Recheck levels monthly until normalized.\n5. Implement strict dietary and lifestyle modifications.";
  } else {
    return "1. URGENT: Seek immediate medical consultation.\n2. High-dose intravenous B-vitamin therapy may be required.\n3. Genetic counseling and testing for methylation cycle disorders.\n4. Comprehensive cardiovascular and neurological evaluation.\n5. Close monitoring and follow-up every 2-4 weeks.";
  }
}
