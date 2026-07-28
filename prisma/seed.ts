import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')
  
  // 1. Create default Admin
  const adminPasswordHash = "hashed_password_here" // In a real app this should be hashed, for now we will just use a placeholder or handle it in auth
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: 'password123', // TO-DO: hash this in production
    },
  })
  console.log({ admin })

  // 2. Global Config
  await prisma.globalConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      sessionDuration: 20
    }
  })

  // 3. Add some sample data for testing without login
  const teacher1 = await prisma.teacher.upsert({
    where: { document: 'T-1001' },
    update: {},
    create: {
      document: 'T-1001',
      name: 'Profesor de Matemáticas',
      email: 'mate@colegio.edu.co',
      magicLinkToken: 'magic-token-t1'
    }
  })

  const parent1 = await prisma.parent.upsert({
    where: { document: 'P-2001' },
    update: {},
    create: {
      document: 'P-2001',
      name: 'Acudiente Juan Pérez',
      email: 'juan@padres.com'
    }
  })

  const student1 = await prisma.student.upsert({
    where: { document: 'S-3001' },
    update: {},
    create: {
      document: 'S-3001',
      name: 'Estudiante Pedrito Pérez'
    }
  })

  // Relations
  await prisma.studentParent.upsert({
    where: { studentId_parentId: { studentId: student1.id, parentId: parent1.id } },
    update: {},
    create: {
      studentId: student1.id,
      parentId: parent1.id
    }
  })

  await prisma.studentTeacher.upsert({
    where: { studentId_teacherId: { studentId: student1.id, teacherId: teacher1.id } },
    update: {},
    create: {
      studentId: student1.id,
      teacherId: teacher1.id
    }
  })

  console.log('Seed completed successfully.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
