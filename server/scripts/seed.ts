import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

import { User } from '../src/modules/users/user.model';
import { Workspace } from '../src/modules/workspaces/workspace.model';
import { WorkspaceMember } from '../src/modules/members/member.model';
import { Task } from '../src/modules/tasks/task.model';

async function seed() {
  const mongoUri = process.env['MONGODB_URI'];
  if (!mongoUri) throw new Error('MONGODB_URI not set');

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Workspace.deleteMany({});
  await WorkspaceMember.deleteMany({});
  await Task.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 12);

  const [owner, member, viewer] = await User.insertMany([
    { email: 'owner@test.com', passwordHash },
    { email: 'member@test.com', passwordHash },
    { email: 'viewer@test.com', passwordHash },
  ]);

  console.log('Users created');

  const [workspaceA, workspaceB] = await Workspace.insertMany([
    { name: 'Workspace A', createdBy: owner._id },
    { name: 'Workspace B', createdBy: member._id },
  ]);

  console.log('Workspaces created');

  await WorkspaceMember.insertMany([
    { workspaceId: workspaceA._id, userId: owner._id, role: 'OWNER' },
    { workspaceId: workspaceA._id, userId: member._id, role: 'MEMBER' },
    { workspaceId: workspaceA._id, userId: viewer._id, role: 'VIEWER' },
    { workspaceId: workspaceB._id, userId: member._id, role: 'OWNER' },
    { workspaceId: workspaceB._id, userId: owner._id, role: 'VIEWER' },
  ]);

  console.log('Memberships created');

  await Task.insertMany([
    {
      workspaceId: workspaceA._id,
      title: 'Set up project repository',
      description: 'Initialize the GitHub repo and add .gitignore',
      status: 'done',
      createdBy: owner._id,
      assigneeId: member._id,
    },
    {
      workspaceId: workspaceA._id,
      title: 'Design database schema',
      description: 'Plan out all collections and indexes',
      status: 'in_progress',
      createdBy: owner._id,
      assigneeId: owner._id,
    },
    {
      workspaceId: workspaceA._id,
      title: 'Build authentication flow',
      status: 'todo',
      createdBy: member._id,
    },
    {
      workspaceId: workspaceB._id,
      title: 'Write unit tests',
      description: 'Cover all service functions',
      status: 'todo',
      createdBy: member._id,
    },
    {
      workspaceId: workspaceB._id,
      title: 'Deploy to production',
      status: 'todo',
      createdBy: member._id,
      assigneeId: owner._id,
    },
  ]);

  console.log('Tasks created');
  console.log('\nSeed complete!');
  console.log('\nLogin credentials (password: password123):');
  console.log('  owner@test.com  - OWNER of Workspace A, VIEWER of Workspace B');
  console.log('  member@test.com - MEMBER of Workspace A, OWNER of Workspace B');
  console.log('  viewer@test.com - VIEWER of Workspace A');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
