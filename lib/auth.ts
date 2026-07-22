import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function syncUser() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return null;
    }

    // Attempt to retrieve existing user from DB
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (existingUser) {
      return existingUser;
    }

    // Retrieve user metadata from Clerk
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return null;
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress || "";
    const firstName = clerkUser.firstName || "";
    const lastName = clerkUser.lastName || "";
    const imageUrl = clerkUser.imageUrl || "";

    // Create the User in database
    const dbUser = await prisma.user.create({
      data: {
        id: userId,
        email,
        firstName,
        lastName,
        imageUrl,
      },
    });

    return dbUser;
  } catch (error) {
    console.error("Error syncing user with Clerk:", error);
    return null;
  }
}
