import { prisma } from "./db";
import { AuditAction, Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth-options";

export interface AuditContext {
  userId?: string;
  organizationId?: string;
  patientId?: string;
  sessionId?: string;
}

export interface AuditLogEntry {
  action: AuditAction;
  module: string;
  resourceId?: string;
  resourceType?: string;
  description?: string;
  previousValue?: Prisma.InputJsonValue;
  newValue?: Prisma.InputJsonValue;
  success?: boolean;
  errorMessage?: string;
  metadata?: Prisma.InputJsonValue;
}

// Get client info from request headers
export function getClientInfo() {
  try {
    const headersList = headers();
    const forwardedFor = headersList.get("x-forwarded-for");
    const realIp = headersList.get("x-real-ip");
    const ipAddress = forwardedFor?.split(",")[0]?.trim() || realIp || "unknown";
    const userAgent = headersList.get("user-agent") || "unknown";
    return { ipAddress, userAgent };
  } catch {
    return { ipAddress: "unknown", userAgent: "unknown" };
  }
}

// Get current session context
export async function getAuditContext(): Promise<AuditContext> {
  try {
    const session = await getServerSession(authOptions);
    return {
      userId: (session?.user as { id?: string })?.id,
      organizationId: (session?.user as { organizationId?: string })?.organizationId,
    };
  } catch {
    return {};
  }
}

// Main audit logging function
export async function createAuditLog(
  entry: AuditLogEntry,
  context?: Partial<AuditContext>
): Promise<void> {
  try {
    const sessionContext = await getAuditContext();
    const clientInfo = getClientInfo();
    
    const mergedContext = { ...sessionContext, ...context };
    
    await prisma.auditLog.create({
      data: {
        action: entry.action,
        module: entry.module,
        resourceId: entry.resourceId,
        resourceType: entry.resourceType,
        description: entry.description,
        previousValue: entry.previousValue,
        newValue: entry.newValue,
        success: entry.success ?? true,
        errorMessage: entry.errorMessage,
        metadata: entry.metadata,
        userId: mergedContext.userId,
        organizationId: mergedContext.organizationId,
        patientId: mergedContext.patientId,
        sessionId: mergedContext.sessionId,
        ipAddress: clientInfo.ipAddress,
        userAgent: clientInfo.userAgent,
      },
    });
  } catch (error) {
    // Log to console but don't throw - audit failures shouldn't break the app
    console.error("Audit log creation failed:", error);
  }
}

// Helper type for JSON-compatible objects
type JsonObject = { [key: string]: unknown };

// Convenience functions for common actions
export const audit = {
  // Patient module
  patientCreated: (patientId: string, data: JsonObject) =>
    createAuditLog({
      action: "CREATE",
      module: "patient",
      resourceId: patientId,
      resourceType: "Patient",
      description: "Patient record created",
      newValue: data as Prisma.InputJsonValue,
    }, { patientId }),

  patientViewed: (patientId: string) =>
    createAuditLog({
      action: "READ",
      module: "patient",
      resourceId: patientId,
      resourceType: "Patient",
      description: "Patient record viewed",
    }, { patientId }),

  patientUpdated: (patientId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "patient",
      resourceId: patientId,
      resourceType: "Patient",
      description: "Patient record updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }, { patientId }),

  patientDeleted: (patientId: string, data: JsonObject) =>
    createAuditLog({
      action: "DELETE",
      module: "patient",
      resourceId: patientId,
      resourceType: "Patient",
      description: "Patient record deleted",
      previousValue: data as Prisma.InputJsonValue,
    }, { patientId }),

  // Consent module
  consentViewed: (patientId: string, consentId: string) =>
    createAuditLog({
      action: "READ",
      module: "consent",
      resourceId: consentId,
      resourceType: "ConsentRecord",
      description: "Consent record viewed",
    }, { patientId }),

  consentSigned: (patientId: string, consentId: string, metadata: JsonObject) =>
    createAuditLog({
      action: "CREATE",
      module: "consent",
      resourceId: consentId,
      resourceType: "ConsentRecord",
      description: "Consent signed",
      metadata: metadata as Prisma.InputJsonValue,
    }, { patientId }),

  // Clinical history module
  clinicalHistoryViewed: (patientId: string, historyId: string) =>
    createAuditLog({
      action: "READ",
      module: "clinical_history",
      resourceId: historyId,
      resourceType: "ClinicalHistory",
      description: "Clinical history viewed",
    }, { patientId }),

  clinicalHistoryUpdated: (patientId: string, historyId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "clinical_history",
      resourceId: historyId,
      resourceType: "ClinicalHistory",
      description: "Clinical history updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }, { patientId }),

  // Questionnaire module
  questionnaireViewed: (patientId: string, questionnaireId: string) =>
    createAuditLog({
      action: "READ",
      module: "questionnaire",
      resourceId: questionnaireId,
      resourceType: "QuestionnaireResponse",
      description: "Questionnaire viewed",
    }, { patientId }),

  questionnaireUpdated: (patientId: string, questionnaireId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "questionnaire",
      resourceId: questionnaireId,
      resourceType: "QuestionnaireResponse",
      description: "Questionnaire updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }, { patientId }),

  // Progress notes module
  progressNoteCreated: (patientId: string, noteId: string, data: JsonObject) =>
    createAuditLog({
      action: "CREATE",
      module: "progress_notes",
      resourceId: noteId,
      resourceType: "ProgressNote",
      description: "Progress note created",
      newValue: data as Prisma.InputJsonValue,
    }, { patientId }),

  progressNoteViewed: (patientId: string) =>
    createAuditLog({
      action: "READ",
      module: "progress_notes",
      resourceType: "ProgressNote",
      description: "Progress notes viewed",
    }, { patientId }),

  progressNoteUpdated: (patientId: string, noteId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "progress_notes",
      resourceId: noteId,
      resourceType: "ProgressNote",
      description: "Progress note updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }, { patientId }),

  progressNoteDeleted: (patientId: string, noteId: string, data: JsonObject) =>
    createAuditLog({
      action: "DELETE",
      module: "progress_notes",
      resourceId: noteId,
      resourceType: "ProgressNote",
      description: "Progress note deleted",
      previousValue: data as Prisma.InputJsonValue,
    }, { patientId }),

  // Documents module
  documentUploaded: (patientId: string, documentId: string, metadata: JsonObject) =>
    createAuditLog({
      action: "CREATE",
      module: "documents",
      resourceId: documentId,
      resourceType: "Document",
      description: "Document uploaded",
      metadata: metadata as Prisma.InputJsonValue,
    }, { patientId }),

  documentViewed: (patientId: string, documentId: string) =>
    createAuditLog({
      action: "READ",
      module: "documents",
      resourceId: documentId,
      resourceType: "Document",
      description: "Document viewed",
    }, { patientId }),

  documentDownloaded: (patientId: string, documentId: string, fileName: string) =>
    createAuditLog({
      action: "DOWNLOAD",
      module: "documents",
      resourceId: documentId,
      resourceType: "Document",
      description: `Document downloaded: ${fileName}`,
    }, { patientId }),

  documentDeleted: (patientId: string, documentId: string, fileName: string) =>
    createAuditLog({
      action: "DELETE",
      module: "documents",
      resourceId: documentId,
      resourceType: "Document",
      description: `Document deleted: ${fileName}`,
    }, { patientId }),

  // Recommendations module
  recommendationsViewed: (patientId: string, recId: string) =>
    createAuditLog({
      action: "READ",
      module: "recommendations",
      resourceId: recId,
      resourceType: "Recommendation",
      description: "Recommendations viewed",
    }, { patientId }),

  recommendationsUpdated: (patientId: string, recId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "recommendations",
      resourceId: recId,
      resourceType: "Recommendation",
      description: "Recommendations updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }, { patientId }),

  recommendationsPrinted: (patientId: string, recId: string) =>
    createAuditLog({
      action: "PRINT",
      module: "recommendations",
      resourceId: recId,
      resourceType: "Recommendation",
      description: "Recommendations printed",
    }, { patientId }),

  // Auth module
  loginSuccess: (userId: string, email: string) =>
    createAuditLog({
      action: "LOGIN",
      module: "auth",
      resourceId: userId,
      resourceType: "User",
      description: `User logged in: ${email}`,
      success: true,
    }, { userId }),

  loginFailed: (email: string, reason: string) =>
    createAuditLog({
      action: "LOGIN_FAILED",
      module: "auth",
      resourceType: "User",
      description: `Login failed for: ${email}`,
      errorMessage: reason,
      success: false,
    }),

  logout: (userId: string) =>
    createAuditLog({
      action: "LOGOUT",
      module: "auth",
      resourceId: userId,
      resourceType: "User",
      description: "User logged out",
    }, { userId }),

  // User management
  userCreated: (createdUserId: string, data: JsonObject) =>
    createAuditLog({
      action: "CREATE",
      module: "users",
      resourceId: createdUserId,
      resourceType: "User",
      description: "User account created",
      newValue: data as Prisma.InputJsonValue,
    }),

  userUpdated: (updatedUserId: string, previousValue: JsonObject, newValue: JsonObject) =>
    createAuditLog({
      action: "UPDATE",
      module: "users",
      resourceId: updatedUserId,
      resourceType: "User",
      description: "User account updated",
      previousValue: previousValue as Prisma.InputJsonValue,
      newValue: newValue as Prisma.InputJsonValue,
    }),

  userDeleted: (deletedUserId: string, data: JsonObject) =>
    createAuditLog({
      action: "DELETE",
      module: "users",
      resourceId: deletedUserId,
      resourceType: "User",
      description: "User account deleted",
      previousValue: data as Prisma.InputJsonValue,
    }),

  // Export
  dataExported: (module: string, description: string, metadata?: JsonObject) =>
    createAuditLog({
      action: "EXPORT",
      module,
      description,
      metadata: metadata as Prisma.InputJsonValue | undefined,
    }),
};
