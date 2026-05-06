import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Default consent template content
const CONSENT_CONTENT_EN = `INFORMED CONSENT FOR NATUROPATHIC TREATMENT

I, the undersigned patient, hereby consent to receive naturopathic medical treatment from Dr. Rubisel Ramirez NMD at The Lamb Centro Naturista.

I understand that:
1. Naturopathic medicine includes various natural therapies such as nutrition, herbal medicine, homeopathy, and lifestyle counseling.
2. The treatments recommended are based on naturopathic principles and may differ from conventional medical approaches.
3. I have the right to ask questions about any recommended treatment and to refuse any treatment.
4. The information I provide about my health history is accurate and complete to the best of my knowledge.
5. I will inform the practitioner of any changes in my health condition.

I authorize the storage and processing of my personal health information for treatment purposes, in compliance with applicable privacy regulations.

By signing below, I acknowledge that I have read, understood, and agree to the terms of this consent.`;

const CONSENT_CONTENT_ES = `CONSENTIMIENTO INFORMADO PARA TRATAMIENTO NATURISTA

Yo, el paciente abajo firmante, por la presente doy mi consentimiento para recibir tratamiento médico naturista del Dr. Rubisel Ramirez NMD en The Lamb Centro Naturista.

Entiendo que:
1. La medicina naturista incluye varias terapias naturales como nutrición, medicina herbal, homeopatía y asesoramiento de estilo de vida.
2. Los tratamientos recomendados se basan en principios naturistas y pueden diferir de los enfoques médicos convencionales.
3. Tengo derecho a hacer preguntas sobre cualquier tratamiento recomendado y a rechazar cualquier tratamiento.
4. La información que proporciono sobre mi historial de salud es precisa y completa según mi mejor conocimiento.
5. Informaré al profesional sobre cualquier cambio en mi condición de salud.

Autorizo el almacenamiento y procesamiento de mi información personal de salud para fines de tratamiento, en cumplimiento con las regulaciones de privacidad aplicables.

Al firmar abajo, reconozco que he leído, entendido y acepto los términos de este consentimiento.`;

// Permission definitions
const PERMISSIONS = [
  // Patient permissions
  { name: "patient:create", description: "Create new patients", module: "patient", action: "create" },
  { name: "patient:read", description: "View patient records", module: "patient", action: "read" },
  { name: "patient:update", description: "Update patient records", module: "patient", action: "update" },
  { name: "patient:delete", description: "Delete patient records", module: "patient", action: "delete" },
  { name: "patient:list", description: "List all patients", module: "patient", action: "list" },
  
  // Consent permissions
  { name: "consent:read", description: "View consent records", module: "consent", action: "read" },
  { name: "consent:update", description: "Update consent records", module: "consent", action: "update" },
  
  // Clinical history permissions
  { name: "clinical_history:read", description: "View clinical history", module: "clinical_history", action: "read" },
  { name: "clinical_history:update", description: "Update clinical history", module: "clinical_history", action: "update" },
  
  // Questionnaire permissions
  { name: "questionnaire:read", description: "View questionnaire responses", module: "questionnaire", action: "read" },
  { name: "questionnaire:update", description: "Update questionnaire responses", module: "questionnaire", action: "update" },
  
  // Progress notes permissions
  { name: "progress_notes:create", description: "Create progress notes", module: "progress_notes", action: "create" },
  { name: "progress_notes:read", description: "View progress notes", module: "progress_notes", action: "read" },
  { name: "progress_notes:update", description: "Update progress notes", module: "progress_notes", action: "update" },
  { name: "progress_notes:delete", description: "Delete progress notes", module: "progress_notes", action: "delete" },
  
  // Documents permissions
  { name: "documents:create", description: "Upload documents", module: "documents", action: "create" },
  { name: "documents:read", description: "View documents", module: "documents", action: "read" },
  { name: "documents:delete", description: "Delete documents", module: "documents", action: "delete" },
  { name: "documents:download", description: "Download documents", module: "documents", action: "download" },
  
  // Recommendations permissions
  { name: "recommendations:read", description: "View recommendations", module: "recommendations", action: "read" },
  { name: "recommendations:update", description: "Update recommendations", module: "recommendations", action: "update" },
  { name: "recommendations:print", description: "Print recommendations", module: "recommendations", action: "print" },
  
  // Audit permissions
  { name: "audit:read", description: "View audit logs", module: "audit", action: "read" },
  { name: "audit:export", description: "Export audit logs", module: "audit", action: "export" },
  
  // User management permissions
  { name: "users:create", description: "Create users", module: "users", action: "create" },
  { name: "users:read", description: "View users", module: "users", action: "read" },
  { name: "users:update", description: "Update users", module: "users", action: "update" },
  { name: "users:delete", description: "Delete users", module: "users", action: "delete" },
  
  // Admin permissions
  { name: "admin:settings", description: "Manage system settings", module: "admin", action: "settings" },
  { name: "admin:organization", description: "Manage organization", module: "admin", action: "organization" },
];

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Create default organization
  console.log("📁 Creating default organization...");
  const organization = await prisma.organization.upsert({
    where: { slug: "the-lamb-centro-naturista" },
    update: {},
    create: {
      name: "The Lamb Centro Naturista",
      slug: "the-lamb-centro-naturista",
      phone: "(909) 709-1281",
      website: "thelambcentronaturista.com",
      isActive: true,
    },
  });
  console.log(`✅ Organization created: ${organization.name}`);

  // 2. Create permissions
  console.log("🔐 Creating permissions...");
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: perm,
      create: perm,
    });
  }
  console.log(`✅ ${PERMISSIONS.length} permissions created`);

  // 3. Create default admin user (Dr. Rubisel Ramirez)
  console.log("👤 Creating admin user...");
  const hashedPassword = await bcrypt.hash("johndoe123", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "john@doe.com" },
    update: {
      role: UserRole.ADMIN,
      organizationId: organization.id,
      isActive: true,
    },
    create: {
      email: "john@doe.com",
      password: hashedPassword,
      name: "Dr. Rubisel Ramirez NMD",
      role: UserRole.ADMIN,
      organizationId: organization.id,
      isActive: true,
    },
  });
  console.log(`✅ Admin user created: ${adminUser.email} (Role: ${adminUser.role})`);

  // 4. Create consent template
  console.log("📋 Creating consent template...");
  await prisma.consentTemplate.upsert({
    where: {
      organizationId_version: {
        organizationId: organization.id,
        version: "1.0",
      },
    },
    update: {},
    create: {
      organizationId: organization.id,
      version: "1.0",
      titleEn: "Informed Consent for Naturopathic Treatment",
      titleEs: "Consentimiento Informado para Tratamiento Naturista",
      contentEn: CONSENT_CONTENT_EN,
      contentEs: CONSENT_CONTENT_ES,
      isActive: true,
    },
  });
  console.log("✅ Consent template created (v1.0)");

  // 5. Create encryption key reference (for tracking)
  console.log("🔑 Creating encryption key reference...");
  await prisma.encryptionKey.upsert({
    where: { keyId: "default-key-v1" },
    update: {},
    create: {
      keyId: "default-key-v1",
      version: 1,
      algorithm: "AES-256-GCM",
      status: "active",
    },
  });
  console.log("✅ Encryption key reference created");

  console.log("\n🎉 Seeding completed successfully!");
  console.log("\n📝 Default credentials:");
  console.log("   Email: john@doe.com");
  console.log("   Password: johndoe123");
  console.log("   Role: ADMIN");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
