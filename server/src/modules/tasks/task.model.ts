import mongoose, { Document, Schema, Types } from 'mongoose';
import { TaskStatus } from '@teamboard/shared';

export type { TaskStatus };

export interface ITask extends Document {
  workspaceId: Types.ObjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  assigneeIds: Types.ObjectId[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
    assigneeIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

taskSchema.index({ workspaceId: 1 });
taskSchema.index({ workspaceId: 1, status: 1 });
taskSchema.index({ workspaceId: 1, assigneeIds: 1 });

export const Task = mongoose.model<ITask>('Task', taskSchema);
