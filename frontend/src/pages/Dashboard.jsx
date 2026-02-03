import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { projectApi, employeeApi, allocationApi, leaveApi, skillsApi } from '../services/api';
import { FolderKanban, Calendar, AlertCircle, Users, AlertTriangle, UserPlus, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { format, differenceInDays, isWithinInterval, parseISO } from 'date-fns';

const Dashboard = () => {
  const navigate = useNavigate();

  const { data: projects = [], isLoading } = useQuery({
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

  const { data: leaves = [] } = useQuery({
    queryKey: ['leaves'],
    queryFn: leaveApi.getAll,
  });

  const { data: skillsSummary = {} } = useQuery({
    queryKey: ['skillsSummary'],
    queryFn: skillsApi.getSummary,
  });

  // Calculate stats
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.project_status === 'active').length;
  const activeEmployees = employees.filter(e => e.status === 'active').length;
  const allocatedEmployeeIds = new Set(allocations.map(a => a.employee_id));

  // Get employees currently on leave
  const today = new Date();
  const employeesOnLeave = leaves.filter(leave => {
    const start = parseISO(leave.start_date);
    const end = parseISO(leave.end_date);
    return isWithinInterval(today, { start, end });
  });

  // Calculate project health and recommendations
  const getProjectAnalysis = (project) => {
    const totalHours = project.total_tasks * project.estimated_time_per_task;
    const daysRemaining = Math.max(1, differenceInDays(parseISO(project.end_date), today));
    const allocatedCount = project.allocated_employees || 0;

    // Get employees on leave that might affect this project
    const affectedLeaves = leaves.filter(leave => {
      const leaveStart = parseISO(leave.start_date);
      const leaveEnd = parseISO(leave.end_date);
      const projectEnd = parseISO(project.end_date);
      return leaveStart <= projectEnd && leaveEnd >= today;
    });

    const effectiveManpower = Math.max(0, allocatedCount - affectedLeaves.length);
    const dailyCapacity = effectiveManpower * 8; // 8 hours/day
    const totalCapacity = dailyCapacity * daysRemaining;

    // Calculate match with required skills
    const matchingEmployees = employees.filter(emp =>
      emp.status === 'active' &&
      project.required_expertise?.some(skill =>
        emp.skills?.some(empSkill =>
          empSkill.toLowerCase().includes(skill.toLowerCase())
        )
      )
    );
    const availableWithSkills = matchingEmployees.filter(e => !allocatedEmployeeIds.has(e.id)).length;

    let status = 'balanced';
    let recommendation = null;
    let severity = 'green';

    if (totalHours > totalCapacity * 1.2) {
      status = 'overburden';
      severity = 'red';
      const extraHoursNeeded = totalHours - totalCapacity;
      const extraEmployeesNeeded = Math.ceil(extraHoursNeeded / (daysRemaining * 8));
      const extraDaysNeeded = totalCapacity > 0 ? Math.ceil(extraHoursNeeded / dailyCapacity) : daysRemaining;

      if (availableWithSkills >= extraEmployeesNeeded) {
        recommendation = {
          type: 'add_manpower',
          message: `Add ${extraEmployeesNeeded} more employee(s)`,
          count: extraEmployeesNeeded
        };
      } else if (availableWithSkills > 0) {
        recommendation = {
          type: 'add_manpower',
          message: `Add ${availableWithSkills} available + extend deadline`,
          count: availableWithSkills
        };
      } else {
        recommendation = {
          type: 'extend_deadline',
          message: `Extend deadline by ${extraDaysNeeded} day(s)`,
          days: extraDaysNeeded
        };
      }
    } else if (totalHours < totalCapacity * 0.3 && allocatedCount > 1) {
      status = 'underutilized';
      severity = 'yellow';
      const excessEmployees = Math.floor(allocatedCount - (totalHours / (daysRemaining * 8)));
      recommendation = {
        type: 'release_manpower',
        message: `Could release ${excessEmployees} employee(s)`,
        count: excessEmployees
      };
    } else if (affectedLeaves.length > 0) {
      status = 'leave_impact';
      severity = 'orange';
      const lostDays = affectedLeaves.reduce((sum, leave) => {
        const end = parseISO(leave.end_date);
        return sum + Math.min(differenceInDays(end, today), daysRemaining);
      }, 0);
      recommendation = {
        type: 'leave_warning',
        message: `${affectedLeaves.length} on leave, may lose ${lostDays} person-day(s)`,
        leavesCount: affectedLeaves.length
      };
    }

    return {
      status,
      severity,
      recommendation,
      effectiveManpower,
      availableWithSkills,
      matchingEmployees: matchingEmployees.length,
      affectedLeaves: affectedLeaves.length
    };
  };

  // Get all project analyses
  const projectAnalyses = projects.map(p => ({
    project: p,
    analysis: getProjectAnalysis(p)
  }));

  // Filter alerts
  const overburdenProjects = projectAnalyses.filter(pa => pa.analysis.status === 'overburden');
  const underutilizedProjects = projectAnalyses.filter(pa => pa.analysis.status === 'underutilized');
  const leaveImpactProjects = projectAnalyses.filter(pa => pa.analysis.status === 'leave_impact');

  // Underutilized employees (not allocated)
  const underutilizedEmployees = employees.filter(e =>
    e.status === 'active' && !allocatedEmployeeIds.has(e.id)
  );

  const stats = [
    {
      label: 'Active Projects',
      value: activeProjects,
      total: totalProjects,
      icon: FolderKanban,
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      label: 'At Risk',
      value: overburdenProjects.length,
      icon: AlertTriangle,
      bgColor: overburdenProjects.length > 0 ? 'bg-red-50' : 'bg-gray-50',
      iconColor: overburdenProjects.length > 0 ? 'text-red-600' : 'text-gray-400'
    },
    {
      label: 'On Leave Today',
      value: employeesOnLeave.length,
      total: activeEmployees,
      icon: Calendar,
      bgColor: employeesOnLeave.length > 0 ? 'bg-orange-50' : 'bg-green-50',
      iconColor: employeesOnLeave.length > 0 ? 'text-orange-600' : 'text-green-600'
    },
    {
      label: 'Unallocated',
      value: underutilizedEmployees.length,
      total: activeEmployees,
      icon: Users,
      bgColor: underutilizedEmployees.length > 0 ? 'bg-yellow-50' : 'bg-gray-50',
      iconColor: underutilizedEmployees.length > 0 ? 'text-yellow-600' : 'text-gray-400'
    },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      'overburden': { class: 'bg-red-100 text-red-800 border-red-200', text: 'Overburden' },
      'underutilized': { class: 'bg-yellow-100 text-yellow-800 border-yellow-200', text: 'Underutilized' },
      'leave_impact': { class: 'bg-orange-100 text-orange-800 border-orange-200', text: 'Leave Impact' },
      'balanced': { class: 'bg-green-100 text-green-800 border-green-200', text: 'Balanced' }
    };
    return badges[status] || badges['balanced'];
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      'low': 'bg-blue-100 text-blue-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800',
    };
    return badges[priority?.toLowerCase()] || 'bg-blue-100 text-blue-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Resource planning overview with intelligent recommendations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-3xl font-semibold text-gray-900">
                    {stat.value}
                    {stat.total !== undefined && (
                      <span className="text-lg text-gray-400">/{stat.total}</span>
                    )}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alert Cards */}
      {(overburdenProjects.length > 0 || underutilizedEmployees.length > 0 || leaveImpactProjects.length > 0) && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            Alerts & Recommendations
          </h2>

          {/* Overburden Alert */}
          {overburdenProjects.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900">
                      {overburdenProjects.length} Project{overburdenProjects.length > 1 ? 's' : ''} Overburdened
                    </h3>
                    <p className="text-sm text-red-700 mt-1">
                      {overburdenProjects.map(pa => pa.project.name).join(', ')} need more resources
                    </p>
                    {overburdenProjects[0]?.analysis.recommendation && (
                      <p className="text-sm text-red-600 mt-2 font-medium">
                        💡 {overburdenProjects[0].analysis.recommendation.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/allocations')}
                    className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md flex items-center gap-1"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Manpower
                  </button>
                  <button
                    onClick={() => navigate('/projects')}
                    className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-md flex items-center gap-1"
                  >
                    <Clock className="w-4 h-4" />
                    Extend Deadline
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Leave Impact Alert */}
          {leaveImpactProjects.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-orange-900">
                      Leave Impact on {leaveImpactProjects.length} Project{leaveImpactProjects.length > 1 ? 's' : ''}
                    </h3>
                    <p className="text-sm text-orange-700 mt-1">
                      {leaveImpactProjects.map(pa => `${pa.project.name} (${pa.analysis.affectedLeaves} on leave)`).join(', ')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/allocations')}
                  className="px-3 py-1.5 text-sm font-medium text-orange-700 bg-orange-100 hover:bg-orange-200 rounded-md flex items-center gap-1"
                >
                  <UserPlus className="w-4 h-4" />
                  Allocate Backup
                </button>
              </div>
            </div>
          )}

          {/* Underutilized Employees Alert */}
          {underutilizedEmployees.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <TrendingDown className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-yellow-900">
                      {underutilizedEmployees.length} Employee{underutilizedEmployees.length > 1 ? 's' : ''} Not Allocated
                    </h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      {underutilizedEmployees.slice(0, 3).map(e => e.name).join(', ')}
                      {underutilizedEmployees.length > 3 && ` +${underutilizedEmployees.length - 3} more`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/projects')}
                    className="px-3 py-1.5 text-sm font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-md flex items-center gap-1"
                  >
                    <FolderKanban className="w-4 h-4" />
                    Create Project
                  </button>
                  <button
                    onClick={() => navigate('/allocations')}
                    className="px-3 py-1.5 text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 rounded-md flex items-center gap-1"
                  >
                    <UserPlus className="w-4 h-4" />
                    Allocate Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Skills Summary */}
      {skillsSummary.skills && Object.keys(skillsSummary.skills).length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Manpower by Skill</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(skillsSummary.skills).map(([skill, data]) => (
              <div key={skill} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="text-sm font-medium text-gray-700 capitalize mb-2">{skill}</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-green-600">{data.available}</span>
                  <span className="text-gray-400">/</span>
                  <span className="text-lg text-gray-500">{data.total}</span>
                  <span className="text-xs text-gray-400">available</span>
                </div>
                {data.allocated > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    {data.allocated} allocated
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Table with Health Status */}
      <div className="card p-0">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Project Health Overview</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Project</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Priority</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Timeline</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Manpower</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Available</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Health</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Recommendation</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {projectAnalyses.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-4 py-12 text-center">
                    <div className="text-gray-400">
                      <p className="mb-2">No projects yet</p>
                      <button
                        onClick={() => navigate('/projects')}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Create your first project →
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                projectAnalyses.map(({ project, analysis }) => {
                  const statusBadge = getStatusBadge(analysis.status);
                  const daysLeft = differenceInDays(parseISO(project.end_date), today);

                  return (
                    <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-sm text-gray-900">{project.name}</div>
                        <div className="text-xs text-gray-500">{project.client}</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(project.priority)}`}>
                          {project.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="text-sm text-gray-700">
                          {format(parseISO(project.end_date), 'MMM d')}
                        </div>
                        <div className={`text-xs ${daysLeft < 7 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                          {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="font-semibold text-gray-900">{project.allocated_employees || 0}</div>
                        <div className="text-xs text-gray-500">allocated</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="font-semibold text-green-600">{analysis.availableWithSkills}</div>
                        <div className="text-xs text-gray-500">w/ skills</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusBadge.class}`}>
                          {statusBadge.text}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {analysis.recommendation ? (
                          <span className="text-sm text-gray-700">
                            {analysis.recommendation.message}
                          </span>
                        ) : (
                          <span className="text-sm text-green-600">On track ✓</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {analysis.recommendation?.type === 'add_manpower' && (
                          <button
                            onClick={() => navigate('/allocations')}
                            className="px-2 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded"
                          >
                            + Add {analysis.recommendation.count}
                          </button>
                        )}
                        {analysis.recommendation?.type === 'extend_deadline' && (
                          <button
                            onClick={() => navigate('/projects')}
                            className="px-2 py-1 text-xs font-medium text-orange-700 bg-orange-100 hover:bg-orange-200 rounded"
                          >
                            + {analysis.recommendation.days}d
                          </button>
                        )}
                        {analysis.recommendation?.type === 'release_manpower' && (
                          <button
                            onClick={() => navigate('/allocations')}
                            className="px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded"
                          >
                            Release {analysis.recommendation.count}
                          </button>
                        )}
                        {!analysis.recommendation && (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
