import React, { useState, useEffect } from 'react';
import type { Task } from '../types';
import { X, Save } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (task: Task) => void;
    onDelete?: (taskId: string) => void;
    initialTask?: Task | null;
}

const defaultTask: Task = {
    id: '',
    title: '',
    description: '',
    createdAt: '',
    priority: 'Medium',
    difficulty: 'Medium',
    estimate: '',
    status: 'backlog',
    notes: '',
};

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, onDelete, initialTask }) => {
    const [formData, setFormData] = useState<Task>(defaultTask);

    useEffect(() => {
        if (initialTask) {
            setFormData(initialTask);
        } else {
            setFormData({
                ...defaultTask,
                id: uuidv4(),
                createdAt: new Date().toISOString(),
            });
        }
    }, [initialTask, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    const handleDelete = () => {
        if (initialTask && onDelete) {
            if (confirm('Are you sure you want to delete this task?')) {
                onDelete(initialTask.id);
                onClose();
            }
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>{initialTask ? 'Edit Task' : 'New Task'}</h2>
                    <button onClick={onClose} className="btn-icon">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Title</label>
                        <input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            className="form-input"
                            placeholder="Task Title"
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="form-textarea"
                            placeholder="Describe the task..."
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Priority</label>
                            <select name="priority" value={formData.priority} onChange={handleChange} className="form-select">
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Difficulty</label>
                            <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="form-select">
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Estimate</label>
                            <input
                                name="estimate"
                                value={formData.estimate}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="e.g. 2h, 1d"
                            />
                        </div>
                        <div className="form-group">
                            <label>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} className="form-select">
                                <option value="backlog">Backlog</option>
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes || ''}
                            onChange={handleChange}
                            className="form-textarea"
                            placeholder="Additional notes..."
                            rows={2}
                        />
                    </div>

                    <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                        <div>
                            {initialTask && onDelete && (
                                <button type="button" onClick={handleDelete} className="btn-danger">
                                    Delete
                                </button>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
                            <button type="submit" className="btn-primary">
                                <Save size={18} /> Save Task
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};
