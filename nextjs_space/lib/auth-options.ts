import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";

// Extend the built-in session types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      role: UserRole;
      organizationId?: string;
    };
  }
  interface User {
    id: string;
    email: string;
    name?: string;
    role: UserRole;
    organizationId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    organizationId?: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) {
          // Log failed login attempt
          await prisma.auditLog.create({
            data: {
              action: "LOGIN_FAILED",
              module: "auth",
              resourceType: "User",
              description: `Login failed - user not found: ${credentials.email}`,
              success: false,
              errorMessage: "User not found",
            }
          }).catch(() => {}); // Don't fail if audit log fails
          return null;
        }

        // Check if user is active
        if (!user.isActive) {
          await prisma.auditLog.create({
            data: {
              action: "LOGIN_FAILED",
              module: "auth",
              resourceId: user.id,
              resourceType: "User",
              description: `Login failed - account inactive: ${credentials.email}`,
              success: false,
              errorMessage: "Account inactive",
            }
          }).catch(() => {});
          return null;
        }

        // Check if account is locked
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          await prisma.auditLog.create({
            data: {
              action: "LOGIN_FAILED",
              module: "auth",
              resourceId: user.id,
              resourceType: "User",
              description: `Login failed - account locked: ${credentials.email}`,
              success: false,
              errorMessage: "Account locked",
            }
          }).catch(() => {});
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          // Increment failed attempts
          const failedAttempts = user.failedAttempts + 1;
          const lockAccount = failedAttempts >= 5;
          
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedAttempts,
              lockedUntil: lockAccount ? new Date(Date.now() + 30 * 60 * 1000) : null, // 30 min lock
            }
          });

          await prisma.auditLog.create({
            data: {
              action: "LOGIN_FAILED",
              module: "auth",
              resourceId: user.id,
              resourceType: "User",
              description: `Login failed - invalid password: ${credentials.email} (attempt ${failedAttempts})`,
              success: false,
              errorMessage: lockAccount ? "Account locked after 5 failed attempts" : "Invalid password",
            }
          }).catch(() => {});
          
          return null;
        }

        // Reset failed attempts and update last login
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedAttempts: 0,
            lockedUntil: null,
            lastLogin: new Date(),
          }
        });

        // Log successful login
        await prisma.auditLog.create({
          data: {
            action: "LOGIN",
            module: "auth",
            userId: user.id,
            resourceId: user.id,
            resourceType: "User",
            description: `User logged in: ${user.email}`,
            success: true,
            organizationId: user.organizationId,
          }
        }).catch(() => {});

        return {
          id: user.id,
          email: user.email,
          name: user.name || undefined,
          role: user.role,
          organizationId: user.organizationId || undefined,
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours for HIPAA compliance
  },
  pages: {
    signIn: "/login"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.organizationId = user.organizationId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.organizationId = token.organizationId;
      }
      return session;
    }
  },
  events: {
    async signOut({ token }) {
      // Log logout
      if (token?.id) {
        await prisma.auditLog.create({
          data: {
            action: "LOGOUT",
            module: "auth",
            userId: token.id as string,
            resourceId: token.id as string,
            resourceType: "User",
            description: "User logged out",
            success: true,
          }
        }).catch(() => {});
      }
    }
  }
};
