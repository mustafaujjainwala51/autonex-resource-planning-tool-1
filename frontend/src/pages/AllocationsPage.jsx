// import { useState } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { allocationApi, projectApi, employeeApi } from '../services/api';
// import { Plus, X, Edit, Trash2 } from 'lucide-react';
// import { format } from 'date-fns';

// const AllocationsPage = () => {
//   const queryClient = useQueryClient();
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingAllocation, setEditingAllocation] = useState(null);
//   const [error, setError] = useState('');

//   const { data: allocations = [], isLoading } = useQuery({
//     queryKey: ['allocations'],
//     queryFn: allocationApi.getAll,
//   });

//   const { data: projects = [] } = useQuery({
//     queryKey: ['projects'],
//     queryFn: projectApi.getAll,
//   });

//   const { data: employees = [] } = useQuery({
//     queryKey: ['employees'],
//     queryFn: employeeApi.getAll,
//   });

//   const createMutation = useMutation({
//     mutationFn: allocationApi.create,
//     onSuccess: () => {
//       queryClient.invalidateQueries(['allocations']);
//       queryClient.invalidateQueries(['projects']);
//       setIsModalOpen(false);
//       setEditingAllocation(null);
//       setError('');
//     },
//     onError: (err) => {
//       console.error('Create allocation error:', err);
//       const errorMessage = err.response?.data?.detail || err.message || 'Failed to create allocation. Please check all fields and try again.';
//       setError(errorMessage);
//     }
//   });

//   const updateMutation = useMutation({
//     mutationFn: ({ id, data }) => allocationApi.update(id, data),
//     onSuccess: () => {
//       queryClient.invalidateQueries(['allocations']);
//       queryClient.invalidateQueries(['projects']);
//       setIsModalOpen(false);
//       setEditingAllocation(null);
//       setError('');
//     },
//     onError: (err) => {
//       console.error('Update allocation error:', err);
//       const errorMessage = err.response?.data?.detail || err.message || 'Failed to update allocation. Please check all fields and try again.';
//       setError(errorMessage);
//     }
//   });

//   const deleteMutation = useMutation({
//     mutationFn: allocationApi.delete,
//     onSuccess: () => {
//       queryClient.invalidateQueries(['allocations']);
//       queryClient.invalidateQueries(['projects']);
//     },
//   });

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');

//     const formData = new FormData(e.target);

//     // Get all field values
//     const employeeId = formData.get('employee_id');
//     const projectId = formData.get('project_id');
//     const weeklyHours = formData.get('weekly_hours_allocated');
//     const weeklyTasks = formData.get('weekly_tasks_allocated');
//     const productivity = formData.get('productivity_override');
//     const effectiveWeek = formData.get('effective_week');

//     console.log('Form values:', {
//       employeeId, projectId, weeklyHours, weeklyTasks, productivity, effectiveWeek
//     });

//     // Client-side validation
//     if (!employeeId || employeeId === '') {
//       setError('Please select an employee');
//       return;
//     }
//     if (!projectId || projectId === '') {
//       setError('Please select a project');
//       return;
//     }
//     if (!weeklyHours || parseFloat(weeklyHours) <= 0) {
//       setError('Weekly hours must be greater than 0');
//       return;
//     }
//     if (!weeklyTasks || parseInt(weeklyTasks) < 0) {
//       setError('Weekly tasks must be 0 or greater');
//       return;
//     }
//     if (!productivity || parseFloat(productivity) <= 0) {
//       setError('Productivity must be greater than 0');
//       return;
//     }
//     if (!effectiveWeek) {
//       setError('Please select an effective week date');
//       return;
//     }

//     // Ensure date is in YYYY-MM-DD format
//     const dateObj = new Date(effectiveWeek);
//     const formattedDate = dateObj.toISOString().split('T')[0];

//     const data = {
//       employee_id: parseInt(employeeId),
//       project_id: parseInt(projectId),
//       weekly_hours_allocated: parseFloat(weeklyHours),
//       weekly_tasks_allocated: parseInt(weeklyTasks),
//       productivity_override: parseFloat(productivity),
//       effective_week: formattedDate,
//     };

//     console.log('Submitting allocation data:', data);

//     try {
//       if (editingAllocation) {
//         await updateMutation.mutateAsync({ id: editingAllocation.id, data });
//       } else {
//         await createMutation.mutateAsync(data);
//       }
//     } catch (err) {
//       console.error('Mutation error:', err);
//       // Error is handled by onError callback
//     }
//   };

//   const getProjectName = (projectId) => {
//     const project = projects.find(p => p.id === projectId);
//     return project ? project.name : `Project #${projectId}`;
//   };

//   const getEmployeeName = (employeeId) => {
//     const employee = employees.find(e => e.id === employeeId);
//     return employee ? employee.name : `Employee #${employeeId}`;
//   };

//   const activeEmployees = employees.filter(e => e.status === 'active');
//   const activeProjects = projects.filter(p => p.project_status === 'active');

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center py-12">
//         <div className="text-gray-500">Loading allocations...</div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-semibold text-gray-900">Allocations</h1>
//           <p className="mt-1 text-sm text-gray-500">Assign employees to projects</p>
//         </div>
//         <button
//           onClick={() => {
//             setEditingAllocation(null);
//             setError('');
//             setIsModalOpen(true);
//           }}
//           className="btn btn-primary flex items-center gap-2"
//         >
//           <Plus className="w-4 h-4" />
//           Add Allocation
//         </button>
//       </div>

//       {/* Warning if no employees or projects */}
//       {(activeEmployees.length === 0 || activeProjects.length === 0) && (
//         <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
//           <p className="text-sm text-yellow-800">
//             {activeEmployees.length === 0 && activeProjects.length === 0 &&
//               '⚠️ Please create at least one active employee and one active project before creating allocations.'}
//             {activeEmployees.length === 0 && activeProjects.length > 0 &&
//               '⚠️ Please create at least one active employee before creating allocations.'}
//             {activeEmployees.length > 0 && activeProjects.length === 0 &&
//               '⚠️ Please create at least one active project before creating allocations.'}
//           </p>
//         </div>
//       )}

//       <div className="card p-0">
//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead className="bg-gray-50 border-b border-gray-200">
//               <tr>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Employee</th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Project</th>
//                 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Weekly Hours</th>
//                 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Weekly Tasks</th>
//                 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Productivity</th>
//                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Effective Week</th>
//                 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-100">
//               {allocations.length === 0 ? (
//                 <tr>
//                   <td colSpan="7" className="px-4 py-12 text-center">
//                     <div className="text-gray-400">
//                       <p className="mb-2">No allocations yet</p>
//                       <p className="text-sm">Create your first allocation to get started</p>
//                     </div>
//                   </td>
//                 </tr>
//               ) : (
//                 allocations.map((allocation) => (
//                   <tr key={allocation.id} className="hover:bg-gray-50 transition-colors">
//                     <td className="px-4 py-3">
//                       <span className="font-medium text-sm text-gray-900">
//                         {getEmployeeName(allocation.employee_id)}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3">
//                       <span className="text-sm text-gray-700">
//                         {getProjectName(allocation.project_id)}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span className="font-medium text-sm text-gray-900">
//                         {allocation.weekly_hours_allocated}h
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span className="text-sm text-gray-700">
//                         {allocation.weekly_tasks_allocated}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span className={`badge ${allocation.productivity_override === 1.0 ? 'badge-blue' : 'badge-green'}`}>
//                         {allocation.productivity_override}x
//                       </span>
//                     </td>
//                     <td className="px-4 py-3">
//                       <span className="text-sm text-gray-700">
//                         {format(new Date(allocation.effective_week), 'MMM d, yyyy')}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3">
//                       <div className="flex items-center justify-center gap-1">
//                         <button
//                           onClick={() => {
//                             setEditingAllocation(allocation);
//                             setError('');
//                             setIsModalOpen(true);
//                           }}
//                           className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
//                           title="Edit"
//                         >
//                           <Edit className="w-4 h-4" />
//                         </button>
//                         <button
//                           onClick={() => {
//                             if (window.confirm('Delete this allocation?')) {
//                               deleteMutation.mutate(allocation.id);
//                             }
//                           }}
//                           className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
//                           title="Delete"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Modal */}
//       {isModalOpen && (
//         <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
//             <div className="px-6 py-4 border-b border-gray-200">
//               <div className="flex justify-between items-center">
//                 <h2 className="text-xl font-semibold text-gray-900">
//                   {editingAllocation ? 'Edit Allocation' : 'Create Allocation'}
//                 </h2>
//                 <button
//                   onClick={() => {
//                     setIsModalOpen(false);
//                     setEditingAllocation(null);
//                     setError('');
//                   }}
//                   className="text-gray-400 hover:text-gray-600 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>

//             <form onSubmit={handleSubmit} className="p-6">
//               {error && (
//                 <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
//                   <p className="text-sm text-red-800 font-medium">Failed to create allocation</p>
//                   <p className="text-sm text-red-700 mt-1">{error}</p>
//                 </div>
//               )}

//               {(activeEmployees.length === 0 || activeProjects.length === 0) && (
//                 <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
//                   <p className="text-sm text-yellow-800">
//                     {activeEmployees.length === 0 && 'No active employees available. Please create an active employee first.'}
//                     {activeProjects.length === 0 && 'No active projects available. Please create an active project first.'}
//                   </p>
//                 </div>
//               )}

//               <div className="space-y-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Employee <span className="text-red-500">*</span>
//                     </label>
//                     <select
//                       name="employee_id"
//                       required
//                       defaultValue={editingAllocation?.employee_id || ''}
//                       className="input"
//                       disabled={activeEmployees.length === 0}
//                     >
//                       <option value="">Select employee</option>
//                       {activeEmployees.map((employee) => (
//                         <option key={employee.id} value={employee.id}>
//                           {employee.name} - {employee.employee_type}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Project <span className="text-red-500">*</span>
//                     </label>
//                     <select
//                       name="project_id"
//                       required
//                       defaultValue={editingAllocation?.project_id || ''}
//                       className="input"
//                       disabled={activeProjects.length === 0}
//                     >
//                       <option value="">Select project</option>
//                       {activeProjects.map((project) => (
//                         <option key={project.id} value={project.id}>
//                           {project.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Weekly Hours <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="number"
//                       name="weekly_hours_allocated"
//                       required
//                       step="0.5"
//                       min="0.5"
//                       max="168"
//                       defaultValue={editingAllocation?.weekly_hours_allocated || '40'}
//                       className="input"
//                       placeholder="40"
//                     />
//                     <p className="mt-1 text-xs text-gray-500">Hours per week (max 168)</p>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Weekly Tasks <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="number"
//                       name="weekly_tasks_allocated"
//                       required
//                       min="0"
//                       defaultValue={editingAllocation?.weekly_tasks_allocated || '20'}
//                       className="input"
//                       placeholder="20"
//                     />
//                     <p className="mt-1 text-xs text-gray-500">Number of tasks per week</p>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Productivity <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="number"
//                       name="productivity_override"
//                       required
//                       step="0.1"
//                       min="0.1"
//                       max="2.0"
//                       defaultValue={editingAllocation?.productivity_override || '1.0'}
//                       className="input"
//                       placeholder="1.0"
//                     />
//                     <p className="mt-1 text-xs text-gray-500">Multiplier: 0.1 - 2.0</p>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Effective Week <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="date"
//                       name="effective_week"
//                       required
//                       defaultValue={editingAllocation?.effective_week || new Date().toISOString().split('T')[0]}
//                       className="input"
//                     />
//                     <p className="mt-1 text-xs text-gray-500">Start date for allocation</p>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setIsModalOpen(false);
//                     setEditingAllocation(null);
//                     setError('');
//                   }}
//                   className="btn btn-secondary"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={createMutation.isPending || updateMutation.isPending || activeEmployees.length === 0 || activeProjects.length === 0}
//                   className="btn btn-primary"
//                 >
//                   {createMutation.isPending || updateMutation.isPending
//                     ? 'Saving...'
//                     : editingAllocation
//                       ? 'Update Allocation'
//                       : 'Create Allocation'}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllocationsPage;
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { allocationApi, projectApi, employeeApi } from '../services/api';
import { Plus, Edit, Trash2, X, UserPlus, UserMinus, CheckSquare } from 'lucide-react';

const AllocationsPage = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [editingAllocation, setEditingAllocation] = useState(null);
  
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: projectApi.getAll,
  });
  
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeApi.getAll,
  });
  
  const { data: allocations = [] } = useQuery({
    queryKey: ['allocations'],
    queryFn: allocationApi.getAll,
  });
  
  const createMutation = useMutation({
    mutationFn: allocationApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['allocations']);
      queryClient.invalidateQueries(['projects']);
      setIsModalOpen(false);
      setSelectedProject(null);
      setSelectedEmployees([]);
    },
  });
  
  const deleteMutation = useMutation({
    mutationFn: allocationApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['allocations']);
      queryClient.invalidateQueries(['projects']);
    },
  });
  
  // Handle incoming project selection from Projects page
  useEffect(() => {
    if (location.state?.projectId) {
      const project = projects.find(p => p.id === location.state.projectId);
      if (project) {
        setSelectedProject(project);
        setIsModalOpen(true);
      }
    }
  }, [location.state, projects]);
  
  // Update available employees when project is selected
  useEffect(() => {
    if (selectedProject) {
      const allocated = allocations
        .filter(a => a.project_id === selectedProject.id)
        .map(a => a.employee_id);
      
      const matching = employees.filter(emp =>
        emp.status === 'active' &&
        !allocated.includes(emp.id) &&
        selectedProject.required_expertise?.some(skill =>
          emp.skills?.some(empSkill =>
            empSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
      
      setAvailableEmployees(matching);
    }
  }, [selectedProject, employees, allocations]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check for over-allocation
    const currentAllocated = allocations.filter(a => a.project_id === selectedProject.id).length;
    const newTotal = currentAllocated + selectedEmployees.length;
    const required = selectedProject.required_manpower || 0;
    
    if (newTotal > required) {
      const confirmed = window.confirm(
        `⚠️ Warning: Over-allocation detected!\n\n` +
        `Required Manpower: ${required}\n` +
        `Currently Allocated: ${currentAllocated}\n` +
        `You're adding: ${selectedEmployees.length}\n` +
        `Total will be: ${newTotal}\n\n` +
        `This exceeds the required manpower by ${newTotal - required}.\n\n` +
        `Do you want to proceed anyway?`
      );
      
      if (!confirmed) {
        return;
      }
    }
    
    // Create allocations for all selected employees
    selectedEmployees.forEach(emp => {
      const data = {
        employee_id: emp.id,
        project_id: selectedProject.id,
        weekly_hours_allocated: emp.weekly_availability || 40,
        weekly_tasks_allocated: 0,
        productivity_override: 1.0,
        effective_week: new Date().toISOString().split('T')[0],
      };
      
      createMutation.mutate(data);
    });
  };
  
  const handleEmployeeToggle = (employee) => {
    setSelectedEmployees(prev => {
      const exists = prev.find(e => e.id === employee.id);
      if (exists) {
        return prev.filter(e => e.id !== employee.id);
      } else {
        return [...prev, employee];
      }
    });
  };
  
  const handleSelectAll = () => {
    if (selectedEmployees.length === availableEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(availableEmployees);
    }
  };
  
  const getEmployeeName = (employeeId) => {
    const emp = employees.find(e => e.id === employeeId);
    return emp ? emp.name : 'Unknown';
  };
  
  const getProjectName = (projectId) => {
    const proj = projects.find(p => p.id === projectId);
    return proj ? proj.name : 'Unknown';
  };
  
  const getRequiredManpower = (projectId) => {
    const proj = projects.find(p => p.id === projectId);
    return proj ? proj.required_manpower : 0;
  };
  
  const getAllocatedEmployees = (projectId) => {
    return allocations.filter(a => a.project_id === projectId);
  };
  
  // Group allocations by project
  const projectAllocations = projects.map(project => ({
    project,
    allocations: allocations.filter(a => a.project_id === project.id),
    requiredManpower: project.required_manpower || 0,
  })).filter(pa => pa.allocations.length > 0 || pa.requiredManpower > 0);
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Allocations</h1>
          <p className="mt-1 text-sm text-gray-500">Manage employee allocations to projects</p>
        </div>
        <button
          onClick={() => {
            setSelectedProject(null);
            setSelectedEmployees([]);
            setIsModalOpen(true);
          }}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Allocation
        </button>
      </div>
      
      {/* Allocations Table */}
      <div className="card p-0">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Required Employees</th>
                <th>Allocated Employees</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projectAllocations.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-12 text-gray-500">
                    No allocations found
                  </td>
                </tr>
              ) : (
                projectAllocations.map(({ project, allocations: projectAllocs, requiredManpower }) => (
                  <tr key={project.id}>
                    <td className="font-medium text-gray-900">{project.name}</td>
                    <td className="text-center">
                      <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-md font-medium">
                        {requiredManpower}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex -space-x-2">
                          {projectAllocs.slice(0, 3).map(alloc => {
                            const emp = employees.find(e => e.id === alloc.employee_id);
                            return (
                              <div
                                key={alloc.id}
                                className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-medium border-2 border-white"
                                title={emp?.name}
                              >
                                {emp?.name?.charAt(0).toUpperCase()}
                              </div>
                            );
                          })}
                        </div>
                        {projectAllocs.length > 3 && (
                          <span className="text-sm text-gray-500">
                            +{projectAllocs.length - 3} more
                          </span>
                        )}
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => {
                              setSelectedProject(project);
                              setIsModalOpen(true);
                            }}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="Add employees"
                          >
                            <UserPlus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className={`text-sm font-medium ${
                          projectAllocs.length >= requiredManpower ? 'text-green-600' : 'text-orange-600'
                        }`}>
                          ({projectAllocs.length}/{requiredManpower})
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingAllocation({ project, allocations: projectAllocs });
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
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
      
      {/* Create Allocation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                Create Allocation
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedProject(null);
                  setSelectedEmployees([]);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Project Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Project <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedProject?.id || ''}
                  onChange={(e) => {
                    const project = projects.find(p => p.id === parseInt(e.target.value));
                    setSelectedProject(project);
                    setSelectedEmployees([]);
                  }}
                  className="input"
                  required
                >
                  <option value="">Choose a project...</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name} - Required: {project.required_manpower || 0}
                    </option>
                  ))}
                </select>
              </div>
              
              {selectedProject && (
                <>
                  {/* Required Employees (read-only display) */}
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-900">Required Manpower</p>
                        <p className="text-2xl font-bold text-blue-700">{selectedProject.required_manpower || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-blue-900">Required Skills</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedProject.required_expertise?.map((skill, idx) => (
                            <span key={idx} className="px-2 py-0.5 text-xs bg-blue-200 text-blue-800 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Employee Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Allocate Employees <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleSelectAll}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        <CheckSquare className="w-4 h-4" />
                        {selectedEmployees.length === availableEmployees.length ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                    
                    {availableEmployees.length === 0 ? (
                      <div className="border border-gray-200 rounded-md p-8 text-center">
                        <p className="text-gray-500">No employees available with matching skills</p>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-md max-h-64 overflow-y-auto">
                        {availableEmployees.map(employee => (
                          <div
                            key={employee.id}
                            onClick={() => handleEmployeeToggle(employee)}
                            className={`p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                              selectedEmployees.find(e => e.id === employee.id) ? 'bg-blue-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={!!selectedEmployees.find(e => e.id === employee.id)}
                                onChange={() => {}}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{employee.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-gray-500">{employee.email}</span>
                                  <span className="text-xs text-gray-400">•</span>
                                  <span className="text-xs text-gray-500">{employee.weekly_availability}h/week</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {employee.skills?.slice(0, 3).map((skill, idx) => (
                                    <span key={idx} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                      {skill}
                                    </span>
                                  ))}
                                  {employee.skills?.length > 3 && (
                                    <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-500 rounded">
                                      +{employee.skills.length - 3}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {selectedEmployees.find(e => e.id === employee.id) && (
                                <div className="text-green-600">
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {selectedEmployees.length > 0 && (
                      <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-sm text-green-800">
                          <strong>{selectedEmployees.length}</strong> employee{selectedEmployees.length !== 1 ? 's' : ''} selected
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
              
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedProject(null);
                    setSelectedEmployees([]);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedProject || selectedEmployees.length === 0 || createMutation.isPending}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createMutation.isPending
                    ? 'Allocating...'
                    : `Allocate ${selectedEmployees.length} Employee${selectedEmployees.length !== 1 ? 's' : ''}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Edit Allocation Modal */}
      {editingAllocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                Manage Allocations - {editingAllocation.project.name}
              </h2>
              <button
                onClick={() => setEditingAllocation(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {editingAllocation.allocations.map(alloc => {
                const emp = employees.find(e => e.id === alloc.employee_id);
                return (
                  <div key={alloc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-md hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-medium">
                        {emp?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{emp?.name}</p>
                        <p className="text-sm text-gray-500">{emp?.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm(`Remove ${emp?.name} from this project?`)) {
                          deleteMutation.mutate(alloc.id);
                          setEditingAllocation(null);
                        }
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                      title="Remove"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
              
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => setEditingAllocation(null)}
                  className="w-full btn btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllocationsPage;