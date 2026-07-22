"use server";

import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import type { User } from "@/lib/generated/prisma/client";

/**
 * Syncs the signed-in Clerk user into the local Prisma `User` table (upsert).
 *
 * @returns The created or updated Prisma user record, or `null` when the Clerk user cannot be resolved.
 */
export async function onBoard(): Promise<User | null> {
    let clerkUser;

    try {
        clerkUser = await currentUser();
    } catch (error) {
        if (isClerkUserMissingError(error)) {
            return null;
        }
        throw error;
    }

    if (!clerkUser) {
        return null;
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
    const userData = {
        email,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        imageUrl: clerkUser.imageUrl,
    };

    const existingUser = await prisma.user.findUnique({
        where: { id: clerkUser.id },
    });

    if (existingUser) {
        return prisma.user.update({
            where: { id: clerkUser.id },
            data: userData,
        });
    }

    return prisma.user.create({
        data: {
            id: clerkUser.id,
            ...userData,
        },
    });
}

function isClerkUserMissingError(error: unknown) {
    return (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        (error as { status?: unknown }).status === 404
    );
}
