import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  Trash2,
  Tag,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Play,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Task, Priority, CategoryType } from '../types';
import { getTodayString } from '../utils/storage';
import { soundManager } from '../utils/audio';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completedPomodoros'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onStartFocusOnTask: (taskId: string, taskTitle: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onToggleSubtask,
  onStartFocusOnTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'today' | 'urgent' | 'completed'>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'all'>('all');
  const [expandedSubtasks, setExpandedSubtasks] = useState<Record<string, boolean>>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('work');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newDueDate, setNewDueDate] = useState(getTodayString());
  const [newDueTime, setNewDueTime] = useState('17:00');
  const [newEstimatedPomodoros, setNewEstimatedPomodoros] = useState(2);
  const [newSubtasksInput, setNewSubtasksInput] = useState('');

  const todayStr = getTodayString();

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      // Category
      if (selectedCategory !== 'all' && task.category !== selectedCategory) {
        return false;
      }

      // Filter Tab
      if (activeFilter === 'today') {
        return task.dueDate === todayStr;
      }
      if (activeFilter === 'urgent') {
        return task.priority === 'urgent' || task.priority === 'high';
      }
      if (activeFilter === 'completed') {
        return task.completed;
      }

      return true;
    });
  }, [tasks, searchQuery, activeFilter, selectedCategory, todayStr]);

  const toggleSubtasksDropdown = (id: string) => {
    setExpandedSubtasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const subtasksList = newSubtasksInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title, idx) => ({
        id: `st-new-${Date.now()}-${idx}`,
        title,
        completed: false,
      }));

    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      priority: newPriority,
      completed: false,
      dueDate: newDueDate,
      dueTime: newDueTime || undefined,
      estimatedPomodoros: newEstimatedPomodoros,
      subtasks: subtasksList,
    });

    soundManager.playChime(true);
    setNewTitle('');
    setNewDesc('');
    setNewSubtasksInput('');
    setIsAddModalOpen(false);
  };

  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return { label: 'Urgent', bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
      case 'high':
        return { label: 'High', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'medium':
        return { label: 'Medium', bg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' };
      case 'low':
        return { label: 'Low', bg: 'bg-slate-500/20 text-slate-300 border-slate-500/40' };
    }
  };

  const getCategoryColor = (cat: CategoryType) => {
    switch (cat) {
      case 'work':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
      case 'health':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'study':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'personal':
        return 'text-pink-400 bg-pink-500/10 border-pink-500/30';
      case 'creative':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Search Bar & Quick Add */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, tags, notes..."
            data-testid="search_tasks_input"
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          data-testid="add_task_fab"
          className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline text-xs font-semibold pr-1">New Task</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs font-medium">
        {(['all', 'today', 'urgent', 'completed'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            data-testid={`filter_chip_${filter}`}
            className={`px-3.5 py-1.5 rounded-full capitalize whitespace-nowrap transition-all border ${
              activeFilter === filter
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20 font-bold'
                : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:text-slate-200'
            }`}
          >
            {filter === 'all' ? 'All Tasks' : filter}
          </button>
        ))}
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
        {(['all', 'work', 'health', 'study', 'personal', 'creative'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-2.5 py-1 rounded-lg capitalize transition-all border ${
              selectedCategory === cat
                ? 'bg-slate-700 text-white border-slate-500 font-semibold'
                : 'bg-slate-800/40 text-slate-400 border-slate-800 hover:bg-slate-800'
            }`}
          >
            #{cat}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-slate-800/30 border border-slate-800/60">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-200">No tasks found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              {searchQuery ? 'Try adjusting your search keywords.' : 'All caught up! Add a new task to boost your momentum.'}
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 active:scale-95"
            >
              + Create First Task
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const priorityBadge = getPriorityBadge(task.priority);
            const isSubtasksOpen = !!expandedSubtasks[task.id];
            const completedSubCount = task.subtasks.filter((s) => s.completed).length;

            return (
              <div
                key={task.id}
                data-testid={`task_card_${task.id}`}
                className={`p-4 rounded-2xl border transition-all duration-200 ${
                  task.completed
                    ? 'bg-slate-800/30 border-slate-800/60 opacity-65'
                    : 'bg-slate-800/70 border-slate-700/80 shadow-md hover:border-slate-600'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Complete Checkbox */}
                  <button
                    onClick={() => {
                      onToggleTask(task.id);
                      soundManager.playChime(!task.completed);
                    }}
                    data-testid={`toggle_task_${task.id}`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors flex-shrink-0 active:scale-90"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-400" />
                    )}
                  </button>

                  {/* Task Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-sm font-semibold tracking-tight truncate ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </h4>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {/* Priority Badge */}
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${priorityBadge.bg}`}>
                          {priorityBadge.label}
                        </span>
                      </div>
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Metadata & Actions row */}
                    <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-400">
                      {/* Category */}
                      <span className={`px-2 py-0.5 rounded-md border font-medium uppercase tracking-wider text-[9px] ${getCategoryColor(task.category)}`}>
                        {task.category}
                      </span>

                      {/* Due Date */}
                      <div className="flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>{task.dueDate === todayStr ? 'Today' : task.dueDate}</span>
                        {task.dueTime && <span>• {task.dueTime}</span>}
                      </div>

                      {/* Pomodoros */}
                      <div className="flex items-center gap-1 text-amber-400 font-medium">
                        <span>🍅 {task.completedPomodoros}/{task.estimatedPomodoros}</span>
                      </div>

                      {/* Subtasks dropdown toggle */}
                      {task.subtasks.length > 0 && (
                        <button
                          onClick={() => toggleSubtasksDropdown(task.id)}
                          className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium"
                        >
                          <CheckSquare className="w-3 h-3" />
                          <span>
                            {completedSubCount}/{task.subtasks.length} Subtasks
                          </span>
                          {isSubtasksOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}

                      {/* Right aligned actions */}
                      <div className="ml-auto flex items-center gap-1.5">
                        {!task.completed && (
                          <button
                            onClick={() => onStartFocusOnTask(task.id, task.title)}
                            data-testid={`focus_task_${task.id}`}
                            className="px-2 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1 text-[10px] font-bold transition-all"
                            title="Start Focus Session"
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            Focus
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          data-testid={`delete_task_${task.id}`}
                          className="p-1 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Subtasks Expanded List */}
                    {isSubtasksOpen && task.subtasks.length > 0 && (
                      <div className="mt-3 pl-2 border-l-2 border-indigo-500/30 space-y-1.5 pt-1">
                        {task.subtasks.map((st) => (
                          <div
                            key={st.id}
                            onClick={() => onToggleSubtask(task.id, st.id)}
                            className="flex items-center gap-2 text-xs text-slate-300 hover:text-white cursor-pointer py-0.5 select-none"
                          >
                            <div className="w-3.5 h-3.5 rounded border border-slate-500 flex items-center justify-center">
                              {st.completed && <div className="w-2 h-2 rounded-[2px] bg-indigo-400" />}
                            </div>
                            <span className={st.completed ? 'line-through text-slate-400' : ''}>{st.title}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Create New Task
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Design app dashboard mockups"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  data-testid="input_new_task_title"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notes / Description</label>
                <textarea
                  rows={2}
                  placeholder="Additional context, links, or requirements..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CategoryType)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="work">Work & Sprint</option>
                    <option value="health">Health & Body</option>
                    <option value="study">Study & Skills</option>
                    <option value="personal">Personal Life</option>
                    <option value="creative">Creative Projects</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="urgent">🔴 Urgent (Do First)</option>
                    <option value="high">🟠 High Priority</option>
                    <option value="medium">🔵 Medium Normal</option>
                    <option value="low">⚪ Low / Later</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Estimated Focus 🍅</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newEstimatedPomodoros}
                    onChange={(e) => setNewEstimatedPomodoros(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Subtasks (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="Outline key steps..."
                  value={newSubtasksInput}
                  onChange={(e) => setNewSubtasksInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="submit_create_task"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 active:scale-95 transition-all"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
