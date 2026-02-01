import React, { useState, useEffect, useMemo } from 'react';
import {
    DndContext,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
} from '@dnd-kit/core';
import type {
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Task, Column as ColumnType, ColumnId } from '../types';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';
import { Plus, Search } from 'lucide-react';

const initialColumns: ColumnType[] = [
    { id: 'backlog', title: 'Backlog' },
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'done', title: 'Done' },
];

const defaultTasks: Task[] = [
    {
        id: '1',
        title: 'Design Dashboard',
        description: 'Create high-fidelity mockups for the new dashboard.',
        createdAt: new Date().toISOString(),
        priority: 'High',
        difficulty: 'Medium',
        estimate: '5d',
        status: 'backlog',
        notes: 'Use the new palette.',
    },
    {
        id: '2',
        title: 'Setup CI/CD',
        description: 'Configure GitHub Actions for automated testing.',
        createdAt: new Date().toISOString(),
        priority: 'Medium',
        difficulty: 'Hard',
        estimate: '2d',
        status: 'in-progress',
    },
];

export const Board: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>(() => {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : defaultTasks;
    });

    const [activeId, setActiveId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const filteredTasks = useMemo(() => {
        if (!searchQuery) return tasks;
        const lower = searchQuery.toLowerCase();
        return tasks.filter(t =>
            t.title.toLowerCase().includes(lower) ||
            t.description.toLowerCase().includes(lower)
        );
    }, [tasks, searchQuery]);

    // CRUD Operations
    const handleAddTask = () => {
        setEditingTask(null);
        setIsModalOpen(true);
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const handleDeleteTask = (taskId: string) => {
        if (confirm('Are you sure you want to delete this task?')) {
            setTasks(prev => prev.filter(t => t.id !== taskId));
        }
    };

    const handleSaveTask = (task: Task) => {
        if (editingTask) {
            // Edit
            setTasks(prev => prev.map(t => t.id === task.id ? task : t));
        } else {
            // Add
            setTasks(prev => [task, ...prev]);
        }
    };


    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveTask = active.data.current?.type === 'Task';
        const isOverTask = over.data.current?.type === 'Task';
        const isOverColumn = over.data.current?.type === 'Column';

        if (!isActiveTask) return;

        if (isOverTask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    const newTasks = [...tasks];
                    newTasks[activeIndex] = {
                        ...newTasks[activeIndex],
                        status: tasks[overIndex].status
                    }
                    return arrayMove(newTasks, activeIndex, overIndex - (activeIndex < overIndex ? 1 : 0));
                }
                return arrayMove(tasks, activeIndex, overIndex);
            });
        }

        if (isOverColumn) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                if (tasks[activeIndex].status !== overId) {
                    const newTasks = [...tasks];
                    newTasks[activeIndex] = { ...newTasks[activeIndex], status: overId as ColumnId };
                    return arrayMove(newTasks, activeIndex, activeIndex);
                }
                return tasks;
            });
        }
    };

    const activeTask = tasks.find(t => t.id === activeId);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const activeTask = tasks.find(t => t.id === activeId);
        const overTask = tasks.find(t => t.id === overId);

        if (over.data.current?.type === 'Column') {
            setTasks(tasks => {
                return tasks.map(t => t.id === activeId ? { ...t, status: overId as ColumnId } : t);
            });
            return;
        }

        if (activeTask && overTask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    const newTasks = [...tasks];
                    newTasks[activeIndex] = { ...newTasks[activeIndex], status: tasks[overIndex].status };
                    return arrayMove(newTasks, activeIndex, overIndex);
                }
                return arrayMove(tasks, activeIndex, overIndex);
            });
        }
    };


    return (
        <div className="board-container">
            <header className="board-header">
                <div className="board-title">
                    <h1>Task Dashboard</h1>
                    <p>Manage your activity efficiently</p>
                </div>
                <div className="board-controls">
                    <div className="search-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            className="search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={handleAddTask}
                        className="btn-primary"
                    >
                        <Plus size={20} /> New Task
                    </button>
                </div>
            </header>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="board-columns">
                    {initialColumns.map((col) => (
                        <Column
                            key={col.id}
                            column={col}
                            tasks={filteredTasks.filter(t => t.status === col.id)}
                            onEditTask={handleEditTask}
                            onDeleteTask={handleDeleteTask}
                        />
                    ))}
                </div>

                <DragOverlay>
                    {activeTask ? <TaskCard task={activeTask} /> : null}
                </DragOverlay>
            </DndContext>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                initialTask={editingTask}
            />
        </div>
    );
};
