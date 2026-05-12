import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../src/app';
import { User } from '../src/modules/users/user.model';
import { Workspace } from '../src/modules/workspaces/workspace.model';
import { WorkspaceMember } from '../src/modules/members/member.model';
import { Task } from '../src/modules/tasks/task.model';

const TEST_DB = process.env['MONGODB_URI_TEST'] ?? 'mongodb://localhost:27017/teamboard_test';

beforeAll(async () => {
  await mongoose.connect(TEST_DB);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Workspace.deleteMany({});
  await WorkspaceMember.deleteMany({});
  await Task.deleteMany({});
});

async function loginAs(email: string, password = 'password123') {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  const cookies = res.headers['set-cookie'] as string[] | string;
  return Array.isArray(cookies) ? cookies[0] : cookies;
}

async function createUserAndWorkspace(email: string) {
  const passwordHash = await bcrypt.hash('password123', 12);
  const user = await User.create({ email, passwordHash });
  const workspace = await Workspace.create({ name: `${email}'s workspace`, createdBy: user._id });
  await WorkspaceMember.create({ workspaceId: workspace._id, userId: user._id, role: 'OWNER' });
  return { user, workspace };
}

describe('Tenant isolation - cross-tenant reads', () => {
  it('blocks user from Workspace A reading tasks in Workspace B', async () => {
    const { user: userA, workspace: workspaceA } = await createUserAndWorkspace('usera@test.com');
    const { workspace: workspaceB } = await createUserAndWorkspace('userb@test.com');

    await Task.create({
      workspaceId: workspaceB._id,
      title: 'Secret task in B',
      status: 'todo',
      createdBy: userA._id,
    });

    const cookie = await loginAs('usera@test.com');

    const res = await request(app)
      .get(`/api/workspaces/${workspaceB._id}/tasks`)
      .set('Cookie', cookie);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    void workspaceA;
  });

  it('blocks user from Workspace A reading workspace B details', async () => {
    const { workspace: workspaceA } = await createUserAndWorkspace('usera2@test.com');
    const { workspace: workspaceB } = await createUserAndWorkspace('userb2@test.com');

    const cookie = await loginAs('usera2@test.com');

    const res = await request(app)
      .get(`/api/workspaces/${workspaceB._id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(403);
    void workspaceA;
  });
});

describe('Tenant isolation - cross-tenant writes', () => {
  it('blocks user from Workspace A updating a task in Workspace B', async () => {
    const { workspace: workspaceA } = await createUserAndWorkspace('writera@test.com');
    const { user: userB, workspace: workspaceB } = await createUserAndWorkspace('writerb@test.com');

    const task = await Task.create({
      workspaceId: workspaceB._id,
      title: 'Task in Workspace B',
      status: 'todo',
      createdBy: userB._id,
    });

    const cookie = await loginAs('writera@test.com');

    const res = await request(app)
      .patch(`/api/workspaces/${workspaceB._id}/tasks/${task._id}`)
      .set('Cookie', cookie)
      .send({ title: 'Hacked title' });

    expect(res.status).toBe(403);
    void workspaceA;
  });

  it('blocks user from Workspace A deleting a task in Workspace B', async () => {
    const { workspace: workspaceA } = await createUserAndWorkspace('deletea@test.com');
    const { user: userB, workspace: workspaceB } = await createUserAndWorkspace('deleteb@test.com');

    const task = await Task.create({
      workspaceId: workspaceB._id,
      title: 'Task in Workspace B',
      status: 'todo',
      createdBy: userB._id,
    });

    const cookie = await loginAs('deletea@test.com');

    const res = await request(app)
      .delete(`/api/workspaces/${workspaceB._id}/tasks/${task._id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(403);
    void workspaceA;
  });

  it('task update with correct workspaceId but wrong taskId returns 404 (not leaking data)', async () => {
    const { workspace: workspaceA } = await createUserAndWorkspace('leak@test.com');
    const { user: userB, workspace: workspaceB } = await createUserAndWorkspace('leakb@test.com');

    const taskB = await Task.create({
      workspaceId: workspaceB._id,
      title: 'Task B',
      status: 'todo',
      createdBy: userB._id,
    });

    const cookie = await loginAs('leak@test.com');

    const res = await request(app)
      .patch(`/api/workspaces/${workspaceA._id}/tasks/${taskB._id}`)
      .set('Cookie', cookie)
      .send({ title: 'Try to update' });

    expect([404, 403]).toContain(res.status);
  });
});
