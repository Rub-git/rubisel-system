import { UserRole } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth-options";
import { NextResponse } from "next/server";

// Define all permissions in the system
export const PERMISSIONS = {
  // Patient permissions
  PATIENT_CREATE: "patient:create",
  PATIENT_READ: "patient:read",
  PATIENT_UPDATE: "patient:update",
  PATIENT_DELETE: "patient:delete",
  PATIENT_LIST: "patient:list",

  // Consent permissions
  CONSENT_READ: "consent:read",
  CONSENT_UPDATE: "consent:update",

  // Clinical history permissions
  CLINICAL_HISTORY_READ: "clinical_history:read",
  CLINICAL_HISTORY_UPDATE: "clinical_history:update",

  // Questionnaire permissions
  QUESTIONNAIRE_READ: "questionnaire:read",
  QUESTIONNAIRE_UPDATE: "questionnaire:update",

  // Progress notes permissions
  PROGRESS_NOTES_CREATE: "progress_notes:create",
  PROGRESS_NOTES_READ: "progress_notes:read",
  PROGRESS_NOTES_UPDATE: "progress_notes:update",
  PROGRESS_NOTES_DELETE: "progress_notes:delete",

  // Documents permissions
  DOCUMENTS_CREATE: "documents:create",
  DOCUMENTS_READ: "documents:read",
  DOCUMENTS_DELETE: "documents:delete",
  DOCUMENTS_DOWNLOAD: "documents:download",

  // Recommendations permissions
  RECOMMENDATIONS_READ: "recommendations:read",
  RECOMMENDATIONS_UPDATE: "recommendations:update",
  RECOMMENDATIONS_PRINT: "recommendations:print",

  // Audit log permissions
  AUDIT_READ: "audit:read",
  AUDIT_EXPORT: "audit:export",

  // User management permissions
  USERS_CREATE: "users:create",
  USERS_READ: "users:read",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",

  // Admin permissions
  ADMIN_SETTINGS: "admin:settings",
  ADMIN_ORGANIZATION: "admin:organization",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Define which roles have which permissions
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS), // All permissions
  
  ADMIN: [
    // All patient operations
    PERMISSIONS.PATIENT_CREATE,
    PERMISSIONS.PATIENT_READ,
    PERMISSIONS.PATIENT_UPDATE,
    PERMISSIONS.PATIENT_DELETE,
    PERMISSIONS.PATIENT_LIST,
    // All clinical operations
    PERMISSIONS.CONSENT_READ,
    PERMISSIONS.CONSENT_UPDATE,
    PERMISSIONS.CLINICAL_HISTORY_READ,
    PERMISSIONS.CLINICAL_HISTORY_UPDATE,
    PERMISSIONS.QUESTIONNAIRE_READ,
    PERMISSIONS.QUESTIONNAIRE_UPDATE,
    PERMISSIONS.PROGRESS_NOTES_CREATE,
    PERMISSIONS.PROGRESS_NOTES_READ,
    PERMISSIONS.PROGRESS_NOTES_UPDATE,
    PERMISSIONS.PROGRESS_NOTES_DELETE,
    PERMISSIONS.DOCUMENTS_CREATE,
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_DELETE,
    PERMISSIONS.DOCUMENTS_DOWNLOAD,
    PERMISSIONS.RECOMMENDATIONS_READ,
    PERMISSIONS.RECOMMENDATIONS_UPDATE,
    PERMISSIONS.RECOMMENDATIONS_PRINT,
    // Audit
    PERMISSIONS.AUDIT_READ,
    PERMISSIONS.AUDIT_EXPORT,
    // User management
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE,
    // Admin
    PERMISSIONS.ADMIN_SETTINGS,
  ],

  DOCTOR: [
    // Full patient operations except delete
    PERMISSIONS.PATIENT_CREATE,
    PERMISSIONS.PATIENT_READ,
    PERMISSIONS.PATIENT_UPDATE,
    PERMISSIONS.PATIENT_LIST,
    // All clinical operations
    PERMISSIONS.CONSENT_READ,
    PERMISSIONS.CONSENT_UPDATE,
    PERMISSIONS.CLINICAL_HISTORY_READ,
    PERMISSIONS.CLINICAL_HISTORY_UPDATE,
    PERMISSIONS.QUESTIONNAIRE_READ,
    PERMISSIONS.QUESTIONNAIRE_UPDATE,
    PERMISSIONS.PROGRESS_NOTES_CREATE,
    PERMISSIONS.PROGRESS_NOTES_READ,
    PERMISSIONS.PROGRESS_NOTES_UPDATE,
    PERMISSIONS.PROGRESS_NOTES_DELETE,
    PERMISSIONS.DOCUMENTS_CREATE,
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_DELETE,
    PERMISSIONS.DOCUMENTS_DOWNLOAD,
    PERMISSIONS.RECOMMENDATIONS_READ,
    PERMISSIONS.RECOMMENDATIONS_UPDATE,
    PERMISSIONS.RECOMMENDATIONS_PRINT,
    // View only audit
    PERMISSIONS.AUDIT_READ,
  ],

  ASSISTANT: [
    // Read-only patient access + limited write
    PERMISSIONS.PATIENT_READ,
    PERMISSIONS.PATIENT_LIST,
    // Read consent
    PERMISSIONS.CONSENT_READ,
    // Read clinical history
    PERMISSIONS.CLINICAL_HISTORY_READ,
    // Read questionnaire
    PERMISSIONS.QUESTIONNAIRE_READ,
    // Create and read progress notes
    PERMISSIONS.PROGRESS_NOTES_CREATE,
    PERMISSIONS.PROGRESS_NOTES_READ,
    // Read documents
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_DOWNLOAD,
    // Read recommendations
    PERMISSIONS.RECOMMENDATIONS_READ,
    PERMISSIONS.RECOMMENDATIONS_PRINT,
  ],
};

// Check if a role has a specific permission
export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

// Check if a role has any of the specified permissions
export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

// Check if a role has all of the specified permissions
export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

// Get all permissions for a role
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

// Extended session user type
export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  organizationId?: string;
}

// Get current user session with role
export async function getSessionWithRole(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user as SessionUser;
}

// API route permission check wrapper
export async function checkPermission(
  requiredPermission: Permission
): Promise<{ allowed: boolean; user: SessionUser | null; response?: NextResponse }> {
  const user = await getSessionWithRole();

  if (!user) {
    return {
      allowed: false,
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!user.role) {
    return {
      allowed: false,
      user,
      response: NextResponse.json({ error: "No role assigned" }, { status: 403 }),
    };
  }

  if (!hasPermission(user.role, requiredPermission)) {
    return {
      allowed: false,
      user,
      response: NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      ),
    };
  }

  return { allowed: true, user };
}

// Check multiple permissions (any)
export async function checkAnyPermission(
  requiredPermissions: Permission[]
): Promise<{ allowed: boolean; user: SessionUser | null; response?: NextResponse }> {
  const user = await getSessionWithRole();

  if (!user) {
    return {
      allowed: false,
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!user.role || !hasAnyPermission(user.role, requiredPermissions)) {
    return {
      allowed: false,
      user,
      response: NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      ),
    };
  }

  return { allowed: true, user };
}

// Role hierarchy for display
export const ROLE_LABELS: Record<UserRole, { en: string; es: string }> = {
  SUPER_ADMIN: { en: "Super Admin", es: "Super Administrador" },
  ADMIN: { en: "Administrator", es: "Administrador" },
  DOCTOR: { en: "Doctor", es: "Doctor" },
  ASSISTANT: { en: "Assistant", es: "Asistente" },
};

// Role hierarchy for permissions inheritance checks
export const ROLE_HIERARCHY: UserRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "DOCTOR",
  "ASSISTANT",
];

// Check if role1 is higher or equal to role2 in hierarchy
export function isRoleHigherOrEqual(role1: UserRole, role2: UserRole): boolean {
  const index1 = ROLE_HIERARCHY.indexOf(role1);
  const index2 = ROLE_HIERARCHY.indexOf(role2);
  return index1 <= index2;
}
