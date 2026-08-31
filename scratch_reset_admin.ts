import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'minyar.frifita@insat.ucar.tn';
  const newPassword = 'admin'; // Mot de passe facile pour tester

  // Hasher le mot de passe
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Mettre à jour l'utilisateur
  const updatedUser = await prisma.user.update({
    where: { email },
    data: { password: hashedPassword },
  });

  console.log(`Mot de passe réinitialisé pour ${updatedUser.email}.`);
  console.log(`Nouveau mot de passe : ${newPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
