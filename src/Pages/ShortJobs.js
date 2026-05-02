import axios from "axios";
import { useEffect, useRef, useState } from "react";
import {
  FiBriefcase,
  FiCheckCircle,
  FiDollarSign,
  FiList,
  FiMapPin,
  FiX,
  FiArrowLeft,
  FiSend,
  FiZap,
  FiPlus,
  FiClock,
  FiFileText,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../utils/config";

const API_BASE = API_BASE_URL;
const PRODUCTION_API = API_BASE_URL;
const LOCAL_ATTENDANCE_API = "http://localhost:5001/api";

// Determine which attendance API to use (prefer local if available, else production)
const ATTENDANCE_API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? LOCAL_ATTENDANCE_API
  : PRODUCTION_API;

function ShortJobs() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "",
    startTime: "",
    endTime: "",
    totalDuration: "",
    salary: "",
    experience: "",
    location: "",
    department: "",
    description: "",
    skills: "",
    jobType: "short",
  });

  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingEmployees, setFetchingEmployees] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const roleRef = useRef(null);
  const deptRef = useRef(null);

  // New States for Dynamic Role/Dept Creation
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [roleForm, setRoleForm] = useState({ name: "", description: "" });
  const [deptForm, setDeptForm] = useState({ name: "", description: "" });
  const [modalLoading, setModalLoading] = useState(false);

  // Get clientId from localStorage
  const clientId = localStorage.getItem('clientId');

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (roleRef.current && !roleRef.current.contains(event.target)) {
        setShowRoleDropdown(false);
      }
      if (deptRef.current && !deptRef.current.contains(event.target)) {
        setShowDeptDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    fetchRoles();
    fetchDepartments();
    fetchEmployees();
  }, []);

  // Automatic Duration Calculation
  useEffect(() => {
    if (formData.startTime && formData.endTime) {
      const [startH, startM] = formData.startTime.split(":").map(Number);
      const [endH, endM] = formData.endTime.split(":").map(Number);

      let startTotal = startH * 60 + startM;
      let endTotal = endH * 60 + endM;

      let diff = endTotal - startTotal;
      if (diff < 0) diff += 24 * 60; // Handle overnight shifts

      const hours = diff / 60;
      const formattedDuration = `${hours.toFixed(1).replace(/\.0$/, "")} Hours`;

      setFormData((prev) => ({ ...prev, totalDuration: formattedDuration }));
    }
  }, [formData.startTime, formData.endTime]);

  const fetchRoles = async () => {
    try {
      // Add clientId as query parameter
      const res = await axios.get(`${ATTENDANCE_API_BASE}/roles/all?clientId=${clientId}`);
      if (res.data.success || Array.isArray(res.data) || res.data.data) {
        let rolesData = Array.isArray(res.data) ? res.data : (res.data.data || res.data.roles || []);
        const uniqueRoles = rolesData.map((r, i) => ({ _id: r._id || i, name: r.name || r.title || r.role })).filter(r => r.name);
        setRoles(uniqueRoles);
      }
    } catch (err) {
      if (ATTENDANCE_API_BASE === LOCAL_ATTENDANCE_API) {
        try {
          const res = await axios.get(`${PRODUCTION_API}/roles/all?clientId=${clientId}`);
          const rolesData = Array.isArray(res.data) ? res.data : (res.data.data || res.data.roles || []);
          const uniqueRoles = rolesData.map((r, i) => ({ _id: r._id || i, name: r.name || r.title || r.role })).filter(r => r.name);
          setRoles(uniqueRoles);
        } catch (prodErr) {
          console.error("Failed to fetch roles from production");
        }
      }
    }
  };

  const fetchDepartments = async () => {
    try {
      // Add clientId as query parameter
      const res = await axios.get(`${ATTENDANCE_API_BASE}/department/all?clientId=${clientId}`);
      if (res.data.success || Array.isArray(res.data) || res.data.data) {
        let deptData = [];
        if (Array.isArray(res.data)) deptData = res.data;
        else if (Array.isArray(res.data.data)) deptData = res.data.data;
        else if (Array.isArray(res.data.departments)) deptData = res.data.departments;
        
        const uniqueDepts = deptData.map((d, index) => {
            if (typeof d === 'string') return { _id: index, name: d };
            return { _id: d._id || index, name: d.name || d.departmentName || "Unknown Dept" };
        }).filter(d => d.name !== "Unknown Dept");
        
        setDepartments(uniqueDepts);
      }
    } catch (err) {
      if (ATTENDANCE_API_BASE === LOCAL_ATTENDANCE_API) {
        try {
          const res = await axios.get(`${PRODUCTION_API}/department/all?clientId=${clientId}`);
          if (res.data.success || Array.isArray(res.data) || res.data.data) {
            let deptData = Array.isArray(res.data) ? res.data : (res.data.data || res.data.departments || []);
            const uniqueDepts = deptData.map((d, i) => ({ _id: d._id || i, name: d.name || d.departmentName })).filter(d => d.name);
            setDepartments(uniqueDepts);
          }
        } catch (prodErr) {
          console.error("Failed to fetch departments from production");
        }
      }
    }
  };

  const fetchEmployees = async () => {
    setFetchingEmployees(true);
    try {
      // Add clientId as query parameter
      const res = await axios.get(`${API_BASE}/employees/get-employees?clientId=${clientId}`);
      const empData = Array.isArray(res.data) ? res.data : res.data.employees || res.data.data || [];
      setEmployees(empData);
    } catch (err) {
      console.error("Failed to fetch employees");
    } finally {
      setFetchingEmployees(false);
    }
  };

  // Extract Roles and Departments from Employees list (Sync with PostNewJob)
  useEffect(() => {
    if (employees.length > 0) {
      // Update Roles
      const employeeRoles = [...new Set(employees.map(emp => (emp.role || emp.position || emp.designation || "").trim()).filter(Boolean))];
      setRoles(prev => {
        const existingNames = new Set(prev.map(r => r.name.toLowerCase()));
        const newRoles = [...prev];
        employeeRoles.forEach((roleName, index) => {
          if (!existingNames.has(roleName.toLowerCase())) {
            newRoles.push({ _id: `emp-role-${index}`, name: roleName });
          }
        });
        return newRoles.sort((a, b) => a.name.localeCompare(b.name));
      });

      // Update Departments
      const employeeDepts = [...new Set(employees.map(emp => (emp.department || emp.dept || "").trim()).filter(Boolean))];
      setDepartments(prev => {
        const existingNames = new Set(prev.map(d => d.name.toLowerCase()));
        const newDepts = [...prev];
        employeeDepts.forEach((deptName, index) => {
          if (!existingNames.has(deptName.toLowerCase())) {
            newDepts.push({ _id: `emp-dept-${index}`, name: deptName });
          }
        });
        return newDepts.sort((a, b) => a.name.localeCompare(b.name));
      });
    }
  }, [employees]);

  const handleCreateRole = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      // Add clientId to request body
      const response = await axios.post(`${ATTENDANCE_API_BASE}/roles/create`, {
        ...roleForm,
        clientId
      });
      if (response.data.success) {
        setMessage({ type: "success", text: `Role "${roleForm.name}" created!` });
        await fetchRoles();
        setFormData(prev => ({ ...prev, role: roleForm.name }));
        setShowRoleModal(false);
        setRoleForm({ name: "", description: "" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to create role" });
    } finally {
      setModalLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      // Add clientId to request body
      const response = await axios.post(`${ATTENDANCE_API_BASE}/department/create`, {
        ...deptForm,
        clientId
      });
      if (response.data.success) {
        setMessage({ type: "success", text: `Department "${deptForm.name}" created!` });
        await fetchDepartments();
        setFormData(prev => ({ ...prev, department: deptForm.name }));
        setShowDeptModal(false);
        setDeptForm({ name: "", description: "" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to create department" });
    } finally {
      setModalLoading(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Add clientId to form data
      const response = await axios.post(`${API_BASE}/jobs/create`, {
        ...formData,
        clientId
      });
      if (response.data.success) {
        setMessage({ type: "success", text: "Short job posted successfully!" });
        setTimeout(() => navigate("/posted-short-jobs"), 1800);
      }
    } catch (error) {
      setMessage({ type: "error", text: error.response?.data?.message || "Failed to post job" });
    } finally {
      setLoading(false);
    }
  };

  // Show loading if no clientId
  if (!clientId) {
    return (
      <div className="w-full min-h-screen bg-gray-50/50 p-4 lg:p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Please login to post short jobs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50/50 p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Post Short Job</h1>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">
          Configure short-term recruitment details
        </p>
      </div>

      {/* Status Message */}
      {message.text && (
        <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
          message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
        }`}>
          {message.type === "success" ? <FiCheckCircle size={18} /> : <FiX size={18} />}
          <span className="text-sm font-bold">{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Core Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <FiBriefcase size={20} className="text-indigo-600" />
                </div>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Job Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Role */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Job Position *</label>
                  <div className="relative" ref={roleRef}>
                    <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="text" name="role" value={formData.role} onChange={(e) => { handleChange(e); setShowRoleDropdown(true); }}
                      onFocus={() => setShowRoleDropdown(true)} required autoComplete="off"
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium"
                      placeholder="e.g. ICU Nurse" />
                    {showRoleDropdown && (
                      <div className="absolute z-20 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl max-h-56 overflow-y-auto no-scrollbar">
                        <button type="button" onClick={() => setShowRoleModal(true)} className="w-full px-4 py-3 text-left text-xs font-bold text-indigo-600 hover:bg-indigo-50 border-b border-gray-50 flex items-center gap-2">
                          <FiPlus /> Create New Role
                        </button>
                        {roles.filter(r => r.name.toLowerCase().includes(formData.role.toLowerCase())).map(role => (
                          <button key={role._id} type="button" onClick={() => { setFormData(p => ({ ...p, role: role.name })); setShowRoleDropdown(false); }}
                            className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                            {role.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Department */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Department *</label>
                  <div className="relative" ref={deptRef}>
                    <FiList className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="text" name="department" value={formData.department} onChange={(e) => { handleChange(e); setShowDeptDropdown(true); }}
                      onFocus={() => setShowDeptDropdown(true)} required autoComplete="off"
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium"
                      placeholder="Select Department" />
                    {showDeptDropdown && (
                      <div className="absolute z-20 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl max-h-56 overflow-y-auto no-scrollbar">
                        <button type="button" onClick={() => setShowDeptModal(true)} className="w-full px-4 py-3 text-left text-xs font-bold text-indigo-600 hover:bg-indigo-50 border-b border-gray-50 flex items-center gap-2">
                          <FiPlus /> Create New Department
                        </button>
                        {departments.filter(d => d.name.toLowerCase().includes(formData.department.toLowerCase())).map(dept => (
                          <button key={dept._id} type="button" onClick={() => { setFormData(p => ({ ...p, department: dept.name })); setShowDeptDropdown(false); }}
                            className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                            {dept.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Start Time */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Start Time *</label>
                  <div className="relative">
                    <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium" />
                  </div>
                </div>

                {/* End Time */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">End Time *</label>
                  <div className="relative">
                    <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium" />
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Duration *</label>
                  <div className="relative">
                    <FiZap className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="text" name="totalDuration" value={formData.totalDuration} readOnly required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 cursor-not-allowed outline-none text-sm font-bold"
                      placeholder="Calculated automatically" />
                  </div>
                </div>

                {/* Salary */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Salary / Pay *</label>
                  <div className="relative">
                    <FaRupeeSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                    <input type="text" name="salary" value={formData.salary} onChange={handleChange} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium"
                      placeholder="e.g. 2000 / Day" />
                  </div>
                </div>

                {/* Experience */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Experience Required *</label>
                  <select name="experience" value={formData.experience} onChange={handleChange} required
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium bg-white appearance-none">
                    <option value="">Select Experience</option>
                    <option value="Fresher">Fresher</option>
                    <option value="0-1">0-1 Years</option>
                    <option value="1-2">1-2 Years</option>
                    <option value="2-3">2-3 Years</option>
                    <option value="3-5">3-5 Years</option>
                  </select>
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location *</label>
                  <div className="relative">
                    <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="text" name="location" value={formData.location} onChange={handleChange} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium"
                      placeholder="e.g. Hyderabad" />
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Required Skills *</label>
                  <div className="relative">
                    <FiFileText className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input type="text" name="skills" value={formData.skills} onChange={handleChange} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium"
                      placeholder="e.g. Nursing, Communication, Patient Care (separate by comma)" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <FiFileText size={20} className="text-blue-600" />
                </div>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Job Description</h2>
              </div>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={6} required
                className="w-full p-6 rounded-2xl border border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all outline-none text-sm font-medium resize-none"
                placeholder="Detail the shift responsibilities and requirements..." />
            </div>
          </div>

          {/* Right Column - Actions */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 sticky top-6">
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiSend /> Post Short Job</>}
              </button>
              <button type="button" onClick={() => navigate(-1)} className="w-full mt-4 py-4 px-6 rounded-2xl bg-gray-50 text-gray-500 text-sm font-bold hover:bg-gray-100 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      </form>

      {/* Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Create New Role</h3>
              <button onClick={() => setShowRoleModal(false)} className="p-2 hover:bg-white rounded-xl transition-all"><FiX size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreateRole} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Role Name</label>
                <input type="text" value={roleForm.name} onChange={(e) => setRoleForm(p => ({ ...p, name: e.target.value }))} required
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-indigo-600" placeholder="e.g. Senior Nurse" />
              </div>
              <button type="submit" disabled={modalLoading} className="w-full py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all">
                {modalLoading ? "Creating..." : "Create Role"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Dept Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Create New Department</h3>
              <button onClick={() => setShowDeptModal(false)} className="p-2 hover:bg-white rounded-xl transition-all"><FiX size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreateDepartment} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Department Name</label>
                <input type="text" value={deptForm.name} onChange={(e) => setDeptForm(p => ({ ...p, name: e.target.value }))} required
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-indigo-600" placeholder="e.g. Cardiology" />
              </div>
              <button type="submit" disabled={modalLoading} className="w-full py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all">
                {modalLoading ? "Creating..." : "Create Department"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShortJobs;