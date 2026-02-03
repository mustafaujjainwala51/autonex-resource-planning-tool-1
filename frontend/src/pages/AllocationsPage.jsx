import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationApi, projectApi, employeeApi } from '../services/api';
import { Plus, X, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const AllocationsPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAllocation, setEditingAllocation] = useState(null);
  const [error, setError] = useState('');

  const { data: allocations = [], isLoading } = useQuery({
    queryKey: ['allocations'],
    queryFn: allocationApi.getAll,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectApi.getAll,
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: allocationApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['allocations']);
      queryClient.invalidateQueries(['projects']);
      setIsModalOpen(false);
      setEditingAllocation(null);
      setError('');
    },
    onError: (err) => {
      console.error('Create allocation error:', err);
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to create allocation. Please check all fields and try again.';
      setError(errorMessage);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => allocationApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['allocations']);
      queryClient.invalidateQueries(['projects']);
      setIsModalOpen(false);
      setEditingAllocation(null);
      setError('');
    },
    onError: (err) => {
      console.error('Update allocation error:', err);
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to update allocation. Please check all fields and try again.';
      setError(errorMessage);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: allocationApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['allocations']);
      queryClient.invalidateQueries(['projects']);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const formData = new FormData(e.target);

    // Get all field values
    const employeeId = formData.get('employee_id');
    const projectId = formData.get('project_id');
    const weeklyHours = formData.get('weekly_hours_allocated');
    const weeklyTasks = formData.get('weekly_tasks_allocated');
    const productivity = formData.get('productivity_override');
    const effectiveWeek = formData.get('effective_week');

    console.log('Form values:', {
      employeeId, projectId, weeklyHours, weeklyTasks, productivity, effectiveWeek
    });

    // Client-side validation
    if (!employeeId || employeeId === '') {
      setError('Please select an employee');
      return;
    }
    if (!projectId || projectId === '') {
      setError('Please select a project');
      return;
    }
    if (!weeklyHours || parseFloat(weeklyHours) <= 0) {
      setError('Weekly hours must be greater than 0');
      return;
    }
    if (!weeklyTasks || parseInt(weeklyTasks) < 0) {
      setError('Weekly tasks must be 0 or greater');
      return;
    }
    if (!productivity || parseFloat(productivity) <= 0) {
      setError('Productivity must be greater than 0');
      return;
    }
    if (!effectiveWeek) {
      setError('Please select an effective week date');
      return;
    }

    // Ensure date is in YYYY-MM-DD format
    const dateObj = new Date(effectiveWeek);
    const formattedDate = dateObj.toISOString().split('T')[0];

    const data = {
      employee_id: parseInt(employeeId),
      project_id: parseInt(projectId),
      weekly_hours_allocated: parseFloat(weeklyHours),
      weekly_tasks_allocated: parseInt(weeklyTasks),
      productivity_override: parseFloat(productivity),
      effective_week: formattedDate,
    };

    console.log('Submitting allocation data:', data);

    try {
      if (editingAllocation) {
        await updateMutation.mutateAsync({ id: editingAllocation.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (err) {
      console.error('Mutation error:', err);
      // Error is handled by onError callback
    }
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : `Project #${projectId}`;
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(e => e.id === employeeId);
    return employee ? employee.name : `Employee #${employeeId}`;
  };

  const activeEmployees = employees.filter(e => e.status === 'active');
  const activeProjects = projects.filter(p => p.project_status === 'active');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading allocations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Allocations</h1>
          <p className="mt-1 text-sm text-gray-500">Assign employees to projects</p>
        </div>
        <button
          onClick={() => {
            setEditingAllocation(null);
            setError('');
            setIsModalOpen(true);
          }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Allocation
        </button>
      </div>

      {/* Warning if no employees or projects */}
      {(activeEmployees.length === 0 || activeProjects.length === 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <p className="text-sm text-yellow-800">
            {activeEmployees.length === 0 && activeProjects.length === 0 &&
              '⚠️ Please create at least one active employee and one active project before creating allocations.'}
            {activeEmployees.length === 0 && activeProjects.length > 0 &&
              '⚠️ Please create at least one active employee before creating allocations.'}
            {activeEmployees.length > 0 && activeProjects.length === 0 &&
              '⚠️ Please create at least one active project before creating allocations.'}
          </p>
        </div>
      )}

      <div className="card p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Project</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Weekly Hours</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Weekly Tasks</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Productivity</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Effective Week</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {allocations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-12 text-center">
                    <div className="text-gray-400">
                      <p className="mb-2">No allocations yet</p>
                      <p className="text-sm">Create your first allocation to get started</p>
                    </div>
                  </td>
                </tr>
              ) : (
                allocations.map((allocation) => (
                  <tr key={allocation.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-medium text-sm text-gray-900">
                        {getEmployeeName(allocation.employee_id)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-700">
                        {getProjectName(allocation.project_id)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-medium text-sm text-gray-900">
                        {allocation.weekly_hours_allocated}h
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm text-gray-700">
                        {allocation.weekly_tasks_allocated}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`badge ${allocation.productivity_override === 1.0 ? 'badge-blue' : 'badge-green'}`}>
                        {allocation.productivity_override}x
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-700">
                        {format(new Date(allocation.effective_week), 'MMM d, yyyy')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditingAllocation(allocation);
                            setError('');
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this allocation?')) {
                              deleteMutation.mutate(allocation.id);
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingAllocation ? 'Edit Allocation' : 'Create Allocation'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingAllocation(null);
                    setError('');
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-800 font-medium">Failed to create allocation</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              )}

              {(activeEmployees.length === 0 || activeProjects.length === 0) && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    {activeEmployees.length === 0 && 'No active employees available. Please create an active employee first.'}
                    {activeProjects.length === 0 && 'No active projects available. Please create an active project first.'}
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employee <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="employee_id"
                      required
                      defaultValue={editingAllocation?.employee_id || ''}
                      className="input"
                      disabled={activeEmployees.length === 0}
                    >
                      <option value="">Select employee</option>
                      {activeEmployees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} - {employee.employee_type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="project_id"
                      required
                      defaultValue={editingAllocation?.project_id || ''}
                      className="input"
                      disabled={activeProjects.length === 0}
                    >
                      <option value="">Select project</option>
                      {activeProjects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weekly Hours <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="weekly_hours_allocated"
                      required
                      step="0.5"
                      min="0.5"
                      max="168"
                      defaultValue={editingAllocation?.weekly_hours_allocated || '40'}
                      className="input"
                      placeholder="40"
                    />
                    <p className="mt-1 text-xs text-gray-500">Hours per week (max 168)</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weekly Tasks <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="weekly_tasks_allocated"
                      required
                      min="0"
                      defaultValue={editingAllocation?.weekly_tasks_allocated || '20'}
                      className="input"
                      placeholder="20"
                    />
                    <p className="mt-1 text-xs text-gray-500">Number of tasks per week</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Productivity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="productivity_override"
                      required
                      step="0.1"
                      min="0.1"
                      max="2.0"
                      defaultValue={editingAllocation?.productivity_override || '1.0'}
                      className="input"
                      placeholder="1.0"
                    />
                    <p className="mt-1 text-xs text-gray-500">Multiplier: 0.1 - 2.0</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Effective Week <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="effective_week"
                      required
                      defaultValue={editingAllocation?.effective_week || new Date().toISOString().split('T')[0]}
                      className="input"
                    />
                    <p className="mt-1 text-xs text-gray-500">Start date for allocation</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingAllocation(null);
                    setError('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending || activeEmployees.length === 0 || activeProjects.length === 0}
                  className="btn btn-primary"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : editingAllocation
                      ? 'Update Allocation'
                      : 'Create Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllocationsPage;
