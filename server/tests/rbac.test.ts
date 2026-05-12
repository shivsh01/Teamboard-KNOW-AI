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

async function setupWorkspaceWithRoles() {
  const hash = await bcrypt.hash('password123', 12);
  const [owner, member, viewer] = await User.insertMany([
    { email: 'owner@rbac.com', passwordHash: hash },
    { email: 'member@rbac.com', passwordHash: hash },
    { email: 'viewer@rbac.com', passwordHash: hash },
  ]);

  const workspace = await Workspace.create({ name: 'RBAC Workspace', createdBy: owner._id });

  await WorkspaceMember.insertMany([
    { workspaceId: workspace._id, userId: owner._id, role: 'OWNER' },
    { workspaceId: workspace._id, userId: member._id, role: 'MEMBER' },
    { workspaceId: workspace._id, userId: viewer._id, role: 'VIEWER' },
  ]);

  return { owner, member, viewer, workspace };
}

describe('RBAC - VIEWER cannot create tasks', () => {
  it('returns 403 when VIEWER tries to create a task', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('viewer@rbac.com');

    const res = await request(app)
      .post(`/api/workspaces/${workspace._id}/tasks`)
      .set('Cookie', cookie)
      .send({ title: 'Sneaky task', status: 'todo' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('returns 403 when VIEWER tries to update a task', async () => {
    const { workspace, owner } = await setupWorkspaceWithRoles();

    const task = await Task.create({
      workspaceId: workspace._id,
      title: 'Existing task',
      status: 'todo',
      createdBy: owner._id,
    });

    const cookie = await loginAs('viewer@rbac.com');

    const res = await request(app)
      .patch(`/api/workspaces/${workspace._id}/tasks/${task._id}`)
      .set('Cookie', cookie)
      .send({ title: 'Updated title' });

    expect(res.status).toBe(403);
  });

  it('returns 403 when VIEWER tries to delete a task', async () => {
    const { workspace, owner } = await setupWorkspaceWithRoles();

    const task = await Task.create({
      workspaceId: workspace._id,
      title: 'Task to delete',
      status: 'todo',
      createdBy: owner._id,
    });

    const cookie = await loginAs('viewer@rbac.com');

    const res = await request(app)
      .delete(`/api/workspaces/${workspace._id}/tasks/${task._id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(403);
  });

  it('allows VIEWER to read tasks', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('viewer@rbac.com');

    const res = await request(app)
      .get(`/api/workspaces/${workspace._id}/tasks`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('RBAC - MEMBER permissions', () => {
  it('allows MEMBER to create a task', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('member@rbac.com');

    const res = await request(app)
      .post(`/api/workspaces/${workspace._id}/tasks`)
      .set('Cookie', cookie)
      .send({ title: 'Member task', status: 'todo' });

    expect(res.status).toBe(201);
    expect(res.body.data.task.title).toBe('Member task');
  });

  it('returns 403 when MEMBER tries to invite another member', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('member@rbac.com');

    const res = await request(app)
      .post(`/api/workspaces/${workspace._id}/members/invite`)
      .set('Cookie', cookie)
      .send({ email: 'new@test.com', role: 'VIEWER' });

    expect(res.status).toBe(403);
  });
});

describe('RBAC - OWNER permissions', () => {
  it('allows OWNER to invite a member', async () => {
    const { workspace } = await setupWorkspaceWithRoles();

    const hash = await bcrypt.hash('password123', 12);
    await User.create({ email: 'newuser@test.com', passwordHash: hash });

    const cookie = await loginAs('owner@rbac.com');

    const res = await request(app)
      .post(`/api/workspaces/${workspace._id}/members/invite`)
      .set('Cookie', cookie)
      .send({ email: 'newuser@test.com', role: 'VIEWER' });

    expect(res.status).toBe(201);
  });

  it('allows OWNER to delete workspace', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('owner@rbac.com');

    const res = await request(app)
      .delete(`/api/workspaces/${workspace._id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
  });

  it('blocks non-OWNER from deleting workspace', async () => {
    const { workspace } = await setupWorkspaceWithRoles();
    const cookie = await loginAs('member@rbac.com');

    const res = await request(app)
      .delete(`/api/workspaces/${workspace._id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(403);
  });
});

describe('Auth - JWT validation', () => {
  it('returns 401 with no token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'token=totally.invalid.token');
    expect(res.status).toBe(401);
  });
});
