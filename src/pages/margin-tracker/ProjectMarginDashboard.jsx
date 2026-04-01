import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Filter, IndianRupee, Search, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { exportToCSV, exportToXML } from '../../utils/exportUtils';
import { marginAPI } from '../../services/api';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const normalizeProject = (project) => ({
  ...project,
  id: project.id ?? project._id ?? project.projectName,
  name: project.name ?? project.projectName ?? '',
  client: project.client ?? project.clientName ?? '',
  margin: Number(project.margin ?? project.netMargin ?? 0),
  revenueValue: Number(project.revenue ?? 0),
  revenueLabel:
    typeof project.revenue === 'number'
      ? currencyFormatter.format(project.revenue)
      : (project.revenue ?? currencyFormatter.format(0)),
  status: project.status ?? 'On Track',
});

const ProjectMarginDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: 'All',
    marginRange: 'All',
  });

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (err) {
        console.error('Error parsing current user:', err);
      }
    }
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await marginAPI.getAll();
      setProjects(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const normalizedProjects = projects.map(normalizeProject);

  const handleExport = (type) => {
    if (currentUser?.role === 'Team Lead' || currentUser?.role === 'Viewers' || currentUser?.role?.toLowerCase() === 'hr') {
      alert(`Unauthorized: ${currentUser.role}s cannot download reports.`);
      return;
    }

    if (type === 'CSV') {
      exportToCSV(normalizedProjects, 'Project_Margins.csv');
    } else {
      exportToXML(normalizedProjects, 'Project_Margins.xml', 'ProjectMargins');
    }
  };

  const filteredProjects = normalizedProjects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.client.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filters.status === 'All' || project.status === filters.status;

    let matchesMargin = true;
    if (filters.marginRange === 'Low (<20%)') matchesMargin = project.margin < 20;
    else if (filters.marginRange === 'Mid (20-35%)') matchesMargin = project.margin >= 20 && project.margin <= 35;
    else if (filters.marginRange === 'High (>35%)') matchesMargin = project.margin > 35;

    return matchesSearch && matchesStatus && matchesMargin;
  });

  const avgMargin = normalizedProjects.length > 0
    ? (normalizedProjects.reduce((acc, curr) => acc + curr.margin, 0) / normalizedProjects.length).toFixed(1)
    : 0;

  const totalRevenue = normalizedProjects.length > 0
    ? (normalizedProjects.reduce((acc, curr) => acc + curr.revenueValue, 0) / 1_000_000).toFixed(1)
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500" id="project-margin-content">
      <header className="flex flex-col gap-4 justify-between md:flex-row md:items-center">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-100">
            <IndianRupee className="h-8 w-8 text-primary-600" />
            Project Margin Dashboard
          </h1>
          <p className="mt-2 font-medium text-slate-400">Monitor real-time profitability across your entire project portfolio.</p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser?.role !== 'Team Lead' && currentUser?.role !== 'Viewers' && currentUser?.role?.toLowerCase() !== 'hr' && (
            <>
              <button
                onClick={() => handleExport('XML')}
                className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-bold text-slate-300 shadow-sm transition-all hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                Export XML
              </button>
              <button
                onClick={() => handleExport('CSV')}
                className="flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-primary-500/20 transition-all hover:bg-primary-700"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-sm transition-all lg:col-span-2">
          <h3 className="mb-8 text-lg font-bold text-slate-100">Margin Distribution (%)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={normalizedProjects}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} unit="%" />
                <Tooltip
                  cursor={{ fill: '#0f172a' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="margin" radius={[4, 4, 0, 0]}>
                  {normalizedProjects.map((entry, index) => (
                    <Cell key={`${entry.id}-${index}`} fill={entry.margin < 20 ? '#f43f5e' : entry.margin > 35 ? '#10b981' : '#0ea5e9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-sm transition-all">
          <h3 className="mb-6 text-lg font-bold text-slate-100">Portfolio Summary</h3>
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-900/20 bg-emerald-900/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-500">Avg. Portfolio Margin</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-3xl font-black text-emerald-100">{avgMargin}%</p>
            </div>
            <div className="rounded-2xl border border-rose-900/20 bg-rose-900/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-500">Active Bench Resources</span>
                <AlertCircle className="h-4 w-4 text-rose-500" />
              </div>
              <p className="mt-2 text-3xl font-black text-rose-100">12</p>
            </div>
            <div className="rounded-2xl border border-primary-900/20 bg-primary-900/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-primary-500">Total Active Revenue</span>
                <TrendingUp className="h-4 w-4 text-primary-500" />
              </div>
              <p className="mt-2 text-3xl font-black text-primary-100">Rs {totalRevenue}M</p>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-sm transition-all">
        <div className="space-y-4 border-b border-slate-800 p-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search project or client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-transparent bg-slate-950 py-2 pl-10 pr-4 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <button
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition-all ${
                showMoreFilters ? 'border-primary-500/50 bg-primary-500/10 text-primary-400' : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Filter className="h-4 w-4" />
              More Filters
            </button>
          </div>

          {showMoreFilters && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-4 duration-300 animate-in slide-in-from-top-2 md:grid-cols-2">
              <div className="space-y-2">
                <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="All">All Status</option>
                  <option value="On Track">On Track</option>
                  <option value="Pending">Pending</option>
                  <option value="At Risk">At Risk</option>
                  <option value="Exceeding">Exceeding</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-500">Margin Range</label>
                <select
                  value={filters.marginRange}
                  onChange={(e) => setFilters({ ...filters, marginRange: e.target.value })}
                  className="block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="All">All Ranges</option>
                  <option value="Low (<20%)">Low (&lt;20%)</option>
                  <option value="Mid (20-35%)">Mid (20-35%)</option>
                  <option value="High (>35%)">High (&gt;35%)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-800/50">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Project Name</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Client</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Margin</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Revenue</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    Loading margins...
                  </td>
                </tr>
              ) : filteredProjects.length > 0 ? (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-slate-800/50">
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-200">{project.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-400">{project.client}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-black ${project.margin < 20 ? 'text-rose-500' : project.margin > 35 ? 'text-emerald-500' : 'text-primary-500'}`}>
                          {project.margin}%
                        </span>
                        <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-800 sm:block">
                          <div
                            className={`h-full rounded-full ${project.margin < 20 ? 'bg-rose-500' : project.margin > 35 ? 'bg-emerald-500' : 'bg-primary-500'}`}
                            style={{ width: `${Math.min(Math.max(project.margin, 0), 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-200">{project.revenueLabel}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${
                        project.status === 'Exceeding' ? 'bg-emerald-900/20 text-emerald-500'
                          : project.status === 'At Risk' ? 'bg-rose-900/20 text-rose-500'
                          : 'bg-primary-900/20 text-primary-500'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    No projects tracked yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProjectMarginDashboard;
