import axios from "axios";
import { useEffect, useRef, useState } from "react";
import {
  FiBriefcase,
  FiCheckCircle,
  FiClipboard,
  FiCopy,
  FiDollarSign,
  FiEdit2,
  FiExternalLink,
  FiEye,
  FiList,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiX,
  FiClock,
  FiMapPin
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../utils/config";

const API_BASE = API_BASE_URL;

function PostedShortJobs() {
  const [formData, setFormData] = useState({
    role: "",
    department: "",
    vacancies: "",
    description: "",
    skills: "",
    experience: "",
    location: "",
    salary: "",
    assessmentIds: [],
    startTime: "",
    endTime: "",
    totalDuration: "",
    jobType: "short"
  });

  const [jobs, setJobs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingJobs, setFetchingJobs] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [copiedId, setCopiedId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  const [departmentFilter, setDepartmentFilter] = useState("");
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);
  const [deptSearchQuery, setDeptSearchQuery] = useState("");
  const deptDropdownRef = useRef(null);
  
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 10,
  });
  
  const navigate = useNavigate();

  // Get clientId from localStorage
  const clientId = localStorage.getItem('clientId');

  useEffect(() => {
    if (clientId) {
      fetchJobs();
    }
    fetchRoles();
    fetchDepartments();

    const handleClickOutside = (event) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target)) {
        setIsRoleDropdownOpen(false);
      }
      if (deptDropdownRef.current && !deptDropdownRef.current.contains(event.target)) {
        setIsDeptDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [clientId]);

  const fetchJobs = async () => {
    if (!clientId) {
      console.error("No clientId found");
      return;
    }
    
    setFetchingJobs(true);
    try {
      // GET request with clientId as path parameter
      const res = await axios.get(`${API_BASE}/jobs/all/${clientId}`);
      if (res.data.success) {
        const shortJobs = (res.data.jobPosts || []).filter(job => job.jobType === "short");
        setJobs(shortJobs);
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setJobs([]);
    } finally {
      setFetchingJobs(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API_BASE}/roles/all?clientId=${clientId}`);
      if (res.data.success) {
        setRoles(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch roles:", err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/employees/get-employees?clientId=${clientId}`);
      const empData = Array.isArray(res.data) ? res.data : (res.data.employees || []);
      const uniqueDepartments = [...new Set(empData.map(emp => emp.department).filter(Boolean))];
      setDepartments(uniqueDepartments.sort());
    } catch (err) {
      console.error("Failed to fetch departments:", err);
    }
  };

  const handleEdit = (job) => {
    setIsEditing(true);
    setCurrentJobId(job._id);
    setFormData({
      role: job.role,
      department: job.department || "General",
      vacancies: job.vacancies || 1,
      description: job.description,
      skills: job.skills,
      salary: job.salary,
      location: job.location,
      experience: job.experience,
      startTime: job.startTime || "",
      endTime: job.endTime || "",
      totalDuration: job.totalDuration || "",
      jobType: "short",
      assessmentIds: job.assessmentIds ? job.assessmentIds.map(a => a._id || a) : [],
    });
    setIsModalOpen(true);
  };

  const handleViewDetails = (job) => {
    setSelectedJob(job);
    setIsDetailsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this short job post?")) return;
    if (!clientId) return;
    
    try {
      const res = await axios.delete(`${API_BASE}/jobs/${id}`, {
        data: { clientId }
      });
      if (res.data.success) {
        setMessage({ type: "success", text: "Short job post deleted successfully!" });
        fetchJobs();
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      }
    } catch (err) {
      console.error("Failed to delete job:", err);
      setMessage({ type: "error", text: "Failed to delete job." });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!clientId) {
      setMessage({ type: "error", text: "Client not authenticated. Please login again." });
      return;
    }
    
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      let response;
      const dataToSend = { ...formData, clientId };
      
      if (isEditing) {
        response = await axios.put(`${API_BASE}/jobs/${currentJobId}`, dataToSend);
      } else {
        response = await axios.post(`${API_BASE}/jobs/create`, dataToSend);
      }

      if (response.data.success) {
        setMessage({ type: "success", text: isEditing ? "Short job updated successfully!" : "Short job posted successfully!" });
        fetchJobs();
        setTimeout(() => {
          setIsModalOpen(false);
          setMessage({ type: "", text: "" });
        }, 1500);
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Operation failed." });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (job) => {
    const fullLink = window.location.origin + job.link;
    const template = `🕒 Short Job: ${job.role}
    
⏰ Timing: ${job.startTime} - ${job.endTime} (${job.totalDuration})
📍 Location: ${job.location}
💰 Salary: ${job.salary}
⏳ Exp: ${job.experience}

📝 Description:
${job.description}

📩 Apply here: ${fullLink}`;

    navigator.clipboard.writeText(template);
    setCopiedId(job._id);
    setTimeout(() => setCopiedId(""), 2200);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.skills && job.skills.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = roleFilter ? job.role === roleFilter : true;
    const matchesDept = departmentFilter ? job.department === departmentFilter : true;
    const matchesDate = dateFilter
      ? new Date(job.createdAt).toISOString().slice(0, 10) === dateFilter
      : true;
    return matchesSearch && matchesRole && matchesDept && matchesDate;
  });

  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      totalCount: filteredJobs.length,
      totalPages: Math.ceil(filteredJobs.length / prev.limit),
      currentPage: 1
    }));
  }, [filteredJobs.length, searchQuery, roleFilter, departmentFilter, dateFilter]);

  const indexOfLastItem = pagination.currentPage * pagination.limit;
  const indexOfFirstItem = indexOfLastItem - pagination.limit;
  const currentItems = filteredJobs.slice(indexOfFirstItem, indexOfLastItem);

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      if (i === 1 || i === pagination.totalPages || (i >= pagination.currentPage - 2 && i <= pagination.currentPage + 2)) {
        pageNumbers.push(i);
      } else if (i === pagination.currentPage - 3 || i === pagination.currentPage + 3) {
        pageNumbers.push("...");
      }
    }
    return pageNumbers;
  };

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("");
    setDepartmentFilter("");
    setDateFilter("");
    setRoleSearchQuery("");
    setDeptSearchQuery("");
  };

  // Show loading if no clientId
  if (!clientId) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6 lg:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Please login to view short jobs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6 lg:p-8">
      {/* Filters Section */}
      <div className="p-3 mb-4 bg-white rounded-xl shadow-md">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search Role or Skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Role Filter */}
          <div className="relative" ref={roleDropdownRef}>
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className={`h-9 px-3 text-xs font-medium rounded-lg transition flex items-center gap-2 ${roleFilter ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'}`}
            >
              <FiBriefcase className="text-xs" /> {roleFilter || "All Roles"}
            </button>
            {isRoleDropdownOpen && (
              <div className="absolute z-50 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                <div className="p-2 bg-gray-50 border-b border-gray-100">
                  <input type="text" placeholder="Filter..." value={roleSearchQuery} onChange={(e) => setRoleSearchQuery(e.target.value)} onClick={e => e.stopPropagation()}
                    className="w-full px-2 py-1 text-xs border rounded outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div onClick={() => { setRoleFilter(""); setIsRoleDropdownOpen(false); }} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer border-b border-gray-50 font-medium">All Roles</div>
                {roles.filter(r => r.name?.toLowerCase().includes(roleSearchQuery.toLowerCase())).map(r => (
                  <div key={r._id} onClick={() => { setRoleFilter(r.name); setIsRoleDropdownOpen(false); }} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer">{r.name}</div>
                ))}
              </div>
            )}
          </div>

          {/* Dept Filter */}
          <div className="relative" ref={deptDropdownRef}>
            <button
              onClick={() => setIsDeptDropdownOpen(!isDeptDropdownOpen)}
              className={`h-9 px-3 text-xs font-medium rounded-lg transition flex items-center gap-2 ${departmentFilter ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'}`}
            >
              <FiList className="text-xs" /> {departmentFilter || "All Depts"}
            </button>
            {isDeptDropdownOpen && (
              <div className="absolute z-50 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                <div className="p-2 bg-gray-50 border-b border-gray-100">
                  <input type="text" placeholder="Filter..." value={deptSearchQuery} onChange={(e) => setDeptSearchQuery(e.target.value)} onClick={e => e.stopPropagation()}
                    className="w-full px-2 py-1 text-xs border rounded outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div onClick={() => { setDepartmentFilter(""); setIsDeptDropdownOpen(false); }} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer border-b border-gray-50 font-medium">All Depts</div>
                {departments.filter(d => d?.toLowerCase().includes(deptSearchQuery.toLowerCase())).map((d, i) => (
                  <div key={i} onClick={() => { setDepartmentFilter(d); setIsDeptDropdownOpen(false); }} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer">{d}</div>
                ))}
              </div>
            )}
          </div>

          {/* Date Filter */}
          <div className="relative w-32">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-2 py-2 text-xs border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer"
            />
          </div>

          <button onClick={() => navigate("/short-jobs")} className="h-9 px-4 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 ml-auto">
            <FiPlus /> Post New Short Job
          </button>

          {(searchQuery || roleFilter || departmentFilter || dateFilter) && (
            <button onClick={clearFilters} className="h-9 px-3 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border shadow-lg rounded-2xl overflow-hidden">
        {fetchingJobs ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-sm font-bold text-gray-400 animate-pulse uppercase tracking-widest">Syncing jobs...</p>
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="text-sm text-left text-white bg-gradient-to-r from-green-500 to-blue-600">
                <tr>
                  <th className="px-6 py-4 text-center">Job Role</th>
                  <th className="px-6 py-4 text-center">Timings</th>
                  <th className="px-6 py-4 text-center">Compensation</th>
                  <th className="px-6 py-4 text-center">Dept & Location</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentItems.map((job) => (
                  <tr key={job._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4 text-center font-bold text-gray-900">{job.role}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-medium text-gray-700">{job.startTime} - {job.endTime}</span>
                        <span className="text-[10px] text-blue-500 font-bold uppercase">{job.totalDuration}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-bold text-emerald-600">{job.salary}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center text-xs">
                        <span className="font-bold text-gray-700 uppercase tracking-tighter">{job.department}</span>
                        <span className="text-gray-400">{job.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${job.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button onClick={() => handleViewDetails(job)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg" title="View Details"><FiEye /></button>
                        <button onClick={() => handleEdit(job)} className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg" title="Edit Job"><FiEdit2 /></button>
                        <button onClick={() => handleDelete(job._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Delete Job"><FiTrash2 /></button>
                        <button onClick={() => copyToClipboard(job)} className={`p-2 rounded-lg ${copiedId === job._id ? "text-emerald-600 bg-emerald-50" : "text-gray-400 hover:text-indigo-600"}`} title="Copy Template">
                          {copiedId === job._id ? <FiCheckCircle /> : <FiCopy />}
                        </button>
                        <button onClick={() => window.open(`${window.location.origin}${job.link}`, "_blank")} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Open Link"><FiExternalLink /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination View */}
            <div className="flex flex-col md:flex-row items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-100 gap-4">
              <div className="text-sm text-gray-600">
                Showing <span className="font-bold">{indexOfFirstItem + 1}</span> to <span className="font-bold">{Math.min(indexOfLastItem, filteredJobs.length)}</span> of <span className="font-bold">{filteredJobs.length}</span> results
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setPagination(p => ({ ...p, currentPage: Math.max(1, p.currentPage - 1) }))} disabled={pagination.currentPage === 1}
                  className="px-4 py-2 text-sm font-medium border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50">Previous</button>
                {getPageNumbers().map((n, i) => (
                  <button key={i} onClick={() => typeof n === 'number' && setPagination(p => ({ ...p, currentPage: n }))} disabled={n === '...'}
                    className={`w-9 h-9 text-sm font-bold rounded-lg transition-all ${pagination.currentPage === n ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
                    {n}
                  </button>
                ))}
                <button onClick={() => setPagination(p => ({ ...p, currentPage: Math.min(pagination.totalPages, p.currentPage + 1) }))} disabled={pagination.currentPage === pagination.totalPages}
                  className="px-4 py-2 text-sm font-medium border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50">Next</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-32 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
              <FiSearch size={32} className="text-gray-200" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No short jobs found</h3>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or post a new opening.</p>
          </div>
        )}
      </div>

      {/* Edit Modal (Styled like JobPost) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden relative animate-in slide-in-from-bottom-4 duration-300">
            <div className="px-8 pt-8 pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl text-gray-800 font-bold">{isEditing ? "Update Short Job" : "Post New Short Job"}</h2>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-500 mt-1">Management Portal</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-xl transition-all"><FiX size={20} /></button>
            </div>
            
            <div className="p-8 pt-4 max-h-[75vh] overflow-y-auto no-scrollbar">
              {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${message.type === "success" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                  {message.type === "success" ? <FiCheckCircle /> : <FiX />}
                  <span className="text-sm font-bold">{message.text}</span>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Job Position</label>
                    <input type="text" name="role" value={formData.role} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Salary</label>
                    <input type="text" name="salary" value={formData.salary} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Start Time</label>
                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">End Time</label>
                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Location</label>
                    <input type="text" name="location" value={formData.location} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Experience</label>
                    <input type="text" name="experience" value={formData.experience} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Required Skills</label>
                  <input type="text" name="skills" value={formData.skills} onChange={handleChange} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Nursing, Patient Care" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows={4} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-sm resize-none" />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:bg-gray-50 rounded-xl transition-all">Cancel</button>
                  <button type="submit" disabled={loading} className="flex-[2] py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                    {loading ? "Updating..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {isDetailsModalOpen && selectedJob && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-[2px] animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden relative animate-in slide-in-from-bottom-4 duration-300">
            <div className="px-8 py-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
              <h2 className="text-2xl font-bold">{selectedJob.role}</h2>
              <div className="flex items-center gap-2 mt-1 opacity-90">
                <FiMapPin size={12} />
                <span className="text-[10px] font-bold uppercase tracking-widest">{selectedJob.location} • {selectedJob.department}</span>
              </div>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Timing</p>
                  <p className="text-sm font-bold text-gray-900">{selectedJob.startTime} - {selectedJob.endTime}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Duration</p>
                  <p className="text-sm font-bold text-blue-600">{selectedJob.totalDuration}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Salary</p>
                  <p className="text-sm font-bold text-emerald-600">{selectedJob.salary}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Experience</p>
                  <p className="text-sm font-bold text-gray-900">{selectedJob.experience}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Required Skills</p>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.skills ? selectedJob.skills.split(",").map((s, i) => (
                    <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold border border-indigo-100">{s.trim()}</span>
                  )) : <span className="text-xs text-gray-400">None specified</span>}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Job Description</p>
                <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-700 leading-relaxed max-h-40 overflow-y-auto no-scrollbar border border-gray-100">
                  {selectedJob.description}
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => { setIsDetailsModalOpen(false); handleEdit(selectedJob); }} className="flex-1 py-3 text-sm font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all">Edit Job</button>
                <button onClick={() => setIsDetailsModalOpen(false)} className="flex-1 py-3 text-sm font-bold text-white bg-gray-900 hover:bg-black rounded-xl transition-all">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PostedShortJobs;