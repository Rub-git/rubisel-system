import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPermission, PERMISSIONS, isRoleHigherOrEqual } from "@/lib/permissions";
import { audit } from "@/lib/audit";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/admin/users/[id] - Get user details
export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { allowed, response } = await checkPermission(PERMISSIONS.USERS_READ);
  if (!allowed) return response;

  const { id } = await params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLogin: true,
        failedAttempts: true,
        lockedUntil: true,
        createdAt: true,
        updatedAt: true,
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

// PATCH /api/admin/users/[id] - Update user
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { allowed, user: currentUser, response } = await checkPermission(PERMISSIONS.USERS_UPDATE);
  if (!allowed) return response;

  const { id } = await params;

  try {
    const body = await request.json();
    const { name, role, isActive, password, unlockAccount } = body;

    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent modifying users with higher roles
    if (currentUser && !isRoleHigherOrEqual(currentUser.role, existingUser.role)) {
      return NextResponse.json({ error: "Cannot modify user with higher role" }, { status: 403 });
    }

    // Validate role if provided
    const validRoles: UserRole[] = ["ADMIN", "DOCTOR", "ASSISTANT"];
    if (role && !validRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (password) {
      updateData.password = await bcrypt.hash(password, 12);
      updateData.mustChangePassword = true;
    }
    if (unlockAccount) {
      updateData.failedAttempts = 0;
      updateData.lockedUntil = null;
    }

    const previousValue = {
      name: existingUser.name,
      role: existingUser.role,
      isActive: existingUser.isActive,
    };

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
      },
    });

    // Audit log
    await audit.userUpdated(id, previousValue, {
      name: updatedUser.name,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

// DELETE /api/admin/users/[id] - Delete user
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { allowed, user: currentUser, response } = await checkPermission(PERMISSIONS.USERS_DELETE);
  if (!allowed) return response;

  const { id } = await params;

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent deleting yourself
    if (currentUser?.id === id) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
    }

    // Prevent deleting users with higher roles
    if (currentUser && !isRoleHigherOrEqual(currentUser.role, existingUser.role)) {
      return NextResponse.json({ error: "Cannot delete user with higher role" }, { status: 403 });
    }

    // Soft delete - just deactivate
    await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    // Audit log
    await audit.userDeleted(id, {
      email: existingUser.email,
      name: existingUser.name,
      role: existingUser.role,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
