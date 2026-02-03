import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectApi, employeeApi } from '../services/api';
import { Plus, Edit, Trash2, X, UserCheck, Users } from 'lucide-react';
import { format } from 'date-fns';

const ProjectsPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [matchingEmployeesCount, setMatchingEmployeesCount] = useState(0);
  const [editingAllocation, setEditingAllocation] = useState(null);
  
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectApi.getAll,
  });
  
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeApi.getAll,
  });
  
  const createMutation = useMutation({
    mutationFn: projectApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      setIsModalOpen(false);
      setSkillsInput('');
      setMatchingEmployeesCount(0);
    },
  });
  
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => projectApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      setIsModalOpen(false);
      setEditingProject(null);
      setEditingAllocation(null);
      setSkillsInput('');
      setMatchingEmployeesCount(0);
    },
  });
  
  const deleteMutation = useMutation({
    mutationFn: projectApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
    },
  });
  
  // Calculate matching employees when skills input changes
  useEffect(() => {
    if (skillsInput) {
      const skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
      const matching = employees.filter(emp => 
        emp.status === 'active' && 
        skills.some(skill => 
          emp.skills?.some(empSkill => 
            empSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
      setMatchingEmployeesCount(matching.length);
    } else {
      setMatchingEmployeesCount(0);
    }
  }, [skillsInput, employees]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const startDate = formData.get('start_date');
    const endDate = formData.get('end_date');
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const durationWeeks = Math.ceil(durationDays / 7);
    
    const data = {
      name: formData.get('name'),
      client: formData.get('client'),
      project_type: formData.get('project_type'),
      total_tasks: parseInt(formData.get('total_tasks')),
      estimated_time_per_task: parseFloat(formData.get('estimated_time_per_task')),
      start_date: startDate,
      end_date: endDate,
      daily_target: parseInt(formData.get('daily_target')) || 0,
      priority: formData.get('priority'),
      required_expertise: formData.get('required_expertise').split(',').map(s => s.trim()).filter(Boolean),
      project_duration_weeks: durationWeeks,
      project_duration_days: durationDays,
      project_status: formData.get('project_status') || 'active',
    };
    
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data });
    } else {
      createMutation.mutate(data);
    }
  };
  
  const handleAllocationEdit = (project) => {
    setEditingAllocation(project);
  };
  
  const handleAllocationSave = (projectId, newAllocation) => {
    const project = projects.find(p => p.id === projectId);
    updateMutation.mutate({
      id: projectId,
      data: {
        ...project,
        allocated_employees: parseInt(newAllocation),
      }
    });
  };
  
  const calculateManpower = (project) => {
    const matchingEmployees = employees.filter(emp => 
      emp.status === 'active' && 
      project.required_expertise?.some(skill => 
        emp.skills?.some(empSkill => 
          empSkill.toLowerCase().includes(skill.toLowerCase())
        )
      )
    );
    return matchingEmployees.length;
  };
  
  const calculateManpowerBalance = (project) => {
    const total = employees.filter(emp => emp.status === 'active').length;
    const allocated = project.allocated_employees || 0;
    return total - allocated;
  };
  
  const calculateTasksPerEmployee = (project) => {
    const manpower = calculateManpower(project);
    if (manpower === 0) return 0;
    return Math.round(project.total_tasks / manpower);
  };
  
  const getSystemRecommendation = (project) => {
    const totalHours = project.total_tasks * project.estimated_time_per_task;
    const durationDays = project.project_duration_days || 1;
    const workHoursPerDay = 8;
    const workTime = durationDays * workHoursPerDay;
    
    if (totalHours > workTime * 0.8) {
      return 'Overburden';
    } else if (totalHours > workTime * 0.6) {
      return 'Partial allocation';
    } else if (totalHours < workTime * 0.3) {
      return 'Underutilized';
    } else {
      return 'Well balanced';
    }
  };
  
  const getProjectStatusColor = (project) => {
    const recommendation = getSystemRecommendation(project);
    
    // Red: Overburden or Underutilized
    if (recommendation === 'Overburden' || recommendation === 'Underutilized') {
      return 'badge-red';
    }
    
    // Green: Completed
    if (project.project_status === 'completed') {
      return 'badge-green';
    }
    
    // Yellow: In Progress (active)
    if (project.project_status === 'active') {
      return 'badge-yellow';
    }
    
    // Gray: Other statuses
    return 'badge-gray';
  };
  
  const getPriorityBadge = (priority) => {
    const badges = {
      'low': 'badge-blue',
      'medium': 'badge-yellow',
      'high': 'badge-orange',
      'critical': 'badge-red',
    };
    return badges[priority?.toLowerCase()] || 'badge-blue';
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading projects...</div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">Manage and track all projects</p>
        </div>
        <button
          onClick={() => {
            setEditingProject(null);
            setSkillsInput('');
            setMatchingEmployeesCount(0);
            setIsModalOpen(true);
          }}
          className="btn btn-primary flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </button>
      </div>
      
      <div className="card p-0">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Skills Required</th>
                <th>Total Tasks</th>
                <th>Timeline</th>
                <th>Priority</th>
                <th>Avg Time/Task</th>
                <th>Manpower</th>
                <th>Tasks/Employee</th>
                <th>System Recommendation</th>
                <th>Allocations</th>
                <th>Manpower Balance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan="14" className="text-center py-12 text-gray-500">
                    No projects yet. Create your first project to get started.
                  </td>
                </tr>
              ) : (
                projects.map((project) => {
                  const manpower = calculateManpower(project);
                  const tasksPerEmp = calculateTasksPerEmployee(project);
                  const recommendation = getSystemRecommendation(project);
                  const manpowerBalance = calculateManpowerBalance(project);
                  
                  return (
                    <tr key={project.id}>
                      <td>
                        <div className="font-medium text-gray-900">{project.name}</div>
                        <div className="text-xs text-gray-500">{project.project_type}</div>
                      </td>
                      <td className="text-gray-700">{project.client}</td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {project.required_expertise?.slice(0, 2).map((skill, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700 border border-gray-200">
                              {skill}
                            </span>
                          ))}
                          {project.required_expertise?.length > 2 && (
                            <span className="text-xs text-gray-500">+{project.required_expertise.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="font-medium text-gray-900">{project.total_tasks}</td>
                      <td>
                        <div className="text-sm text-gray-700">
                          {format(new Date(project.start_date), 'MMM d')} - {format(new Date(project.end_date), 'MMM d, yyyy')}
                        </div>
                        <div className="text-xs text-gray-500">
                          {project.project_duration_weeks}w ({project.project_duration_days}d)
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getPriorityBadge(project.priority)}`}>
                          {project.priority}
                        </span>
                      </td>
                      <td className="font-medium text-gray-700">{project.estimated_time_per_task}h</td>
                      <td>
                        <div className="text-center">
                          <div className="font-semibold text-gray-900">{manpower}</div>
                          <div className="text-xs text-gray-500">available</div>
                        </div>
                      </td>
                      <td>
                        <div className="text-center">
                          <div className="font-semibold text-gray-900">{tasksPerEmp}</div>
                          <div className="text-xs text-gray-500">per emp</div>
                        </div>
                      </td>
                      <td>
                        <div className="text-xs">
                          {recommendation === 'Overburden' && (
                            <span className="badge badge-red">Overburden</span>
                          )}
                          {recommendation === 'Underutilized' && (
                            <span className="badge badge-red">Underutilized</span>
                          )}
                          {recommendation === 'Partial allocation' && (
                            <span className="badge badge-yellow">Partial</span>
                          )}
                          {recommendation === 'Well balanced' && (
                            <span className="badge badge-green">Balanced</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {editingAllocation?.id === project.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              defaultValue={project.allocated_employees || 0}
                              className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleAllocationSave(project.id, e.target.value);
                                } else if (e.key === 'Escape') {
                                  setEditingAllocation(null);
                                }
                              }}
                              autoFocus
                            />
                            <button
                              onClick={() => setEditingAllocation(null)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAllocationEdit(project)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded border border-gray-300"
                          >
                            <Users className="w-4 h-4" />
                            <span className="font-medium">{project.allocated_employees || 0}</span>
                            <Edit className="w-3 h-3 text-gray-400" />
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="text-center">
                          <div className={`font-semibold ${manpowerBalance < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                            {manpowerBalance}
                          </div>
                          <div className="text-xs text-gray-500">remaining</div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getProjectStatusColor(project)}`}>
                          {project.project_status}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingProject(project);
                              setSkillsInput(project.required_expertise?.join(', ') || '');
                              setIsModalOpen(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit project"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete "${project.name}"?`)) {
                                deleteMutation.mutate(project.id);
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingProject ? 'Edit Project' : 'Create New Project'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingProject(null);
                    setSkillsInput('');
                    setMatchingEmployeesCount(0);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingProject?.name}
                    className="input"
                    placeholder="Enter project name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Client <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="client"
                    required
                    defaultValue={editingProject?.client}
                    className="input"
                    placeholder="Enter client name"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="project_type"
                    required
                    defaultValue={editingProject?.project_type || 'Full'}
                    className="input"
                  >
                    <option value="PoC">PoC</option>
                    <option value="Full">Full</option>
                    <option value="Side">Side</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="priority"
                    required
                    defaultValue={editingProject?.priority || 'medium'}
                    className="input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="project_status"
                    required
                    defaultValue={editingProject?.project_status || 'active'}
                    className="input"
                  >
                    <option value="active">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on-hold">On Hold</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Tasks <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="total_tasks"
                    required
                    min="1"
                    defaultValue={editingProject?.total_tasks || ''}
                    className="input"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time per Task (hours) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="estimated_time_per_task"
                    required
                    step="0.1"
                    min="0.1"
                    defaultValue={editingProject?.estimated_time_per_task || ''}
                    className="input"
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Daily Target
                  </label>
                  <input
                    type="number"
                    name="daily_target"
                    min="0"
                    defaultValue={editingProject?.daily_target || ''}
                    className="input"
                    placeholder="Optional"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="start_date"
                    required
                    defaultValue={editingProject?.start_date}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="end_date"
                    required
                    defaultValue={editingProject?.end_date}
                    className="input"
                  />
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-800">
                  Project duration will be calculated automatically from the dates above.
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  name="required_expertise"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="input"
                  placeholder="e.g., Python, Data Annotation, Quality Assurance"
                />
                {matchingEmployeesCount > 0 && (
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <UserCheck className="w-4 h-4 text-green-600" />
                    <span className="text-green-700 font-medium">
                      {matchingEmployeesCount} employee{matchingEmployeesCount !== 1 ? 's' : ''} with matching skills available
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingProject(null);
                    setSkillsInput('');
                    setMatchingEmployeesCount(0);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="btn btn-primary"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : editingProject
                    ? 'Update Project'
                    : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
