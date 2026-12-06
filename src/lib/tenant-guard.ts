import prisma from "./prisma";

export async function assertWeddingMember(
  userId: string,
  weddingId: string,
  client: Pick<typeof prisma, "weddingMember"> = prisma
): Promise<void> {
  const member = await client.weddingMember.findUnique({
    where: {
      weddingId_userId: {
        weddingId,
        userId,
      },
    },
  });

  if (!member) {
    throw new Error("FORBIDDEN");
  }
}
