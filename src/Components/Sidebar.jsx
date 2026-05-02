import axios from "axios";
import { useState, useEffect } from "react";
import { FaChevronDown } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Sidebar = ({ isMobile, onLinkClick, isCollapsed, setIsCollapsed }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [openSubDropdown, setOpenSubDropdown] = useState({});
  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [activeItem, setActiveItem] = useState("/dashboard");
  const [hoveredItem, setHoveredItem] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [userRole, setUserRole] = useState(null);
  const [clientProducts, setClientProducts] = useState([]);
  const [clientData, setClientData] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Get user role and client products
  useEffect(() => {
    const role = localStorage.getItem('userRole');
    setUserRole(role);
    
    if (role === 'client') {
      // Get all client products from localStorage
      const products = localStorage.getItem('clientProducts');
      if (products) {
        try {
          const parsedProducts = JSON.parse(products);
          setClientProducts(parsedProducts);
        } catch(e) {
          console.error('Error parsing client products:', e);
        }
      }
      
      // Get client data from localStorage
      const storedClientData = localStorage.getItem('clientData');
      if (storedClientData) {
        try {
          const parsedClient = JSON.parse(storedClientData);
          setClientData(parsedClient);
        } catch(e) {
          console.error('Error parsing client data:', e);
        }
      }
    }
  }, []);

  // Detect active page
  useEffect(() => {
    const path = location.pathname;
    setActiveItem(path);
    setCurrentPage(getPageNameFromPath(path));
  }, [location]);

  const getPageNameFromPath = (path) => {
    const pathMap = {
      "/dashboard": "Dashboard",
      "/attendance-dashboard": "Dashboard",
      "/employeelist": "Employees",
      "/attedancesummary": "Attendance Summary",
      "/attendancelist": "Attendance Records",
      "/today-attendance": "Today Attendance",
      "/absent-today": "Absent Today",
      "/regularization": "Regularization",
      "/all-medical-certificatesforadmin": "AllMedicalCertificateForAdmin",
      "/leavelist": "Leaves",
      "/holidays-calendar": "Holidays",
      "/payroll": "Payroll",
      "/permissions": "Permissions",
      "/all-expensives": "Expenses",
      "/shift": "Shifts",
      "/shiftlist": "Shifts",
      "/locationlist": "Locations",
      "/useractivity": "User Activity",
      "/useraccess": "User Access",
      "/coworking-dashboard": "Coworking Dashboard",
      "/add-cabin": "Add Cabin",
      "/all-cabins": "All Cabins",
      "/all-bookings": "All Bookings",
      "/my-bookings": "My Bookings",
      "/coworking-members": "Members",
      "/coworking-payments": "Payments",
      "/coworking-reports": "Reports",
      "/coworking-settings": "Settings",
      "/bmi-dashboard": "BMI Dashboard",
      "/health-camps": "Health Camps",
      "/camp-registrations": "Camp Registrations",
      "/camp-attendance": "Camp Attendance",
      "/bmi-records": "BMI Records",
      "/health-reports": "Health Reports",
      "/wellness-programs": "Wellness Programs",
      "/health-tips": "Health Tips",
      "/recruitment-dashboard": "Recruitment Dashboard",
      "/job-post": "Jobs",
      "/post-new-job": "Post New Job",
      "/job-positions-status": "Job Positions Status",
      "/job-applicants": "Job Applicants",
      "/score": "Score Board",
      "/assessment-manager": "Assessments",
      "/new-assessment": "New Assessment",
      "/personal-documents": "Personal Documents",
      "/employee-journey": "Employee Journey",
      "/employee-resignation": "Resignations",
      "/all-medical-certificates": "Medical Certificates",
      "/addemployee": "Add Employee",
      "/editemployee": "Edit Employee",
      "/departmentdashboard": "Departments",
      "/roledashboard": "Roles",
      "/addlocation": "Add Location",
      "/empmanagement": "Employee Management",
      "/leaves-report": "Leaves Report",
      "/client-profile": "My Profile"
    };
    return pathMap[path] || "Dashboard";
  };

  const handleMouseMove = (e, itemName) => {
    setTooltipPosition({
      x: e.clientX + 15,
      y: e.clientY - 10,
    });
    setHoveredItem(itemName);
  };

  const toggleDropdown = (e, name) => {
    e.stopPropagation();
    e.preventDefault();
    setOpenDropdown(openDropdown !== name ? name : null);
  };

  const toggleSubDropdown = (e, parentName, subName) => {
    e.stopPropagation();
    e.preventDefault();
    setOpenSubDropdown(prev => ({
      ...prev,
      [parentName]: {
        ...prev[parentName],
        [subName]: !prev[parentName]?.[subName]
      }
    }));
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        "https://credenhealth.onrender.com/api/admin/logout",
        {},
        { withCredentials: true }
      );
    } catch (error) {}
    localStorage.clear();
    navigate("/login");
  };

  const isActive = (path) => activeItem === path;

  const isDropdownActive = (dropdownItems) =>
    dropdownItems?.some((item) => {
      if (item.submenu) {
        return item.submenu.some(sub => isActive(sub.path));
      }
      return isActive(item.path);
    });

  const getProductSection = (productName) => {
    const name = productName.toLowerCase();
    if (name.includes('attendance')) return 'attendance';
    if (name.includes('recruitment')) return 'recruitment';
    if (name.includes('coworking')) return 'coworking';
    if (name.includes('bmi') || name.includes('health') || name.includes('wellness')) return 'bmi';
    if (name.includes('hr') || name.includes('human resource')) return 'hr';
    if (name.includes('crm')) return 'crm';
    if (name.includes('accounting')) return 'accounting';
    return null;
  };

  const getClientMenuItems = () => {
    const menuItems = [];
    
    menuItems.push({
      icon: <i className="ri-dashboard-fill"></i>,
      name: "Dashboard",
      path: "/dashboard",
    });

    if (clientProducts.length > 0) {
      clientProducts.forEach(product => {
        const productName = product.name || product.displayName || "";
        const section = getProductSection(productName);
        
        if (section === 'attendance') {
          menuItems.push({
            icon: <i className="ri-calendar-check-fill"></i>,
            name: "Attendance",
            dropdown: [
              { name: "Dashboard", path: "/attendance-dashboard" },
              { name: "Employees", path: "/employeelist" },
              { name: "Attendance Summary", path: "/attedancesummary" },
              { name: "Attendance Records", path: "/attendancelist" },
              { name: "Today Attendance", path: "/today-attendance" },
              { name: "Absent Today", path: "/absent-today" },
              { name: "Regularization", path: "/regularization" },
              { name: "Leaves", path: "/leavelist" },
              { name: "Holidays", path: "/holidays-calendar" },
              { name: "Payroll", path: "/payroll" },
              { name: "Permissions", path: "/permissions" },
              { name: "Expenses", path: "/all-expensives" },
              { name: "Shifts", path: "/shift" },
              { name: "Locations", path: "/locationlist" },
              { name: "User Activity", path: "/useractivity" },
              { name: "User Access", path: "/useraccess" },
            ],
          });
        }
        
        if (section === 'coworking') {
          menuItems.push({
            icon: <i className="ri-building-4-fill"></i>,
            name: "Coworking",
            dropdown: [
              { name: "Dashboard", path: "/coworking-dashboard" },
              { name: "All Cabins", path: "/mycabins" },
              { name: "All Bookings", path: "/all-bookings" },
            ],
          });
        }
        
        if (section === 'bmi') {
          menuItems.push({
            icon: <i className="ri-hand-heart-fill"></i>,
            name: "Health & Wellness",
            dropdown: [
              { name: "Dashboard", path: "/bmi-dashboard" },
              { name: "Health Camps", path: "/health-camps" },
              { name: "BMI Records", path: "/bmi-records" },
              { name: "Wellness Programs", path: "/wellness-programs" },
              { name: "Health Tips", path: "/health-tips" },
            ],
          });
        }
        
        if (section === 'recruitment') {
          menuItems.push({
            icon: <i className="ri-briefcase-fill"></i>,
            name: "Recruitment",
            dropdown: [
              { name: "Dashboard", path: "/recruitment-dashboard" },
              { name: "Jobs", path: "/job-post" },
              { name: "Post New Job", path: "/post-new-job" },
              { name: "Job Positions Status", path: "/job-positions-status" },
              { name: "Job Applicants", path: "/job-applicants" },
              { name: "Score Board", path: "/score" },
              { name: "Assessments", path: "/assessment-manager" },
              { name: "New Assessment", path: "/new-assessment" },
              { name: "Post Short Job", path: "/short-jobs" },
              { name: "Short Jobs", path: "/posted-short-jobs" },
              { name: "Personal Documents", path: "/personal-documents" },
              { name: "Medical Certificates", path: "/all-medical-certificates" },
              { name: "Employee Journey", path: "/employee-journey" },
              { name: "Resignations", path: "/employee-resignation" },
            ],
          });
        }
      });
    }

    // PROFILE SECTION - Added BEFORE Logout (ABOVE Logout)
    menuItems.push({
      icon: <i className="ri-user-settings-fill"></i>,
      name: "My Profile",
      path: "/client-profile",  // Direct navigation to profile page
    });

    // Add Logout at the end
    menuItems.push({
      icon: <i className="ri-logout-box-r-line"></i>,
      name: "Logout",
      action: handleLogout,
    });

    return menuItems;
  };

  const getAdminMenuItems = () => {
    return [
      { icon: <i className="ri-dashboard-fill"></i>, name: "Dashboard", path: "/dashboard" },
      { icon: <i className="ri-user-fill"></i>, name: "Employees", path: "/employeelist" },
      { icon: <i className="ri-calendar-check-fill"></i>, name: "Attendance", dropdown: [
        { name: "Attendance Summary", path: "/attedancesummary" },
        { name: "Attendance Records", path: "/attendancelist" },
        { name: "Today Attendance", path: "/today-attendance" },
        { name: "Absent Today", path: "/absent-today" },
        { name: "Regularization", path: "/regularization" },
        { name: "AllMedicalCertificateForAdmin", path: "/all-medical-certificatesforadmin" },
      ]},
      { icon: <i className="ri-calendar-close-fill"></i>, name: "Leaves", path: "/leavelist" },
      { icon: <i className="ri-calendar-close-fill"></i>, name: "Holidays", path: "/holidays-calendar" },
      { icon: <i className="ri-shield-keyhole-fill"></i>, name: "Permissions", path: "/permissions" },
      { icon: <i className="ri-money-dollar-box-fill"></i>, name: "Payroll", path: "/payroll" },
      { icon: <i className="ri-money-dollar-box-fill"></i>, name: "Expensives", path: "/all-expensives" },
      { icon: <i className="ri-time-fill"></i>, name: "Shifts", path: "/shift" },
      { icon: <i className="ri-map-pin-2-fill"></i>, name: "Locations", path: "/locationlist" },
      { icon: <i className="ri-history-fill"></i>, name: "User Activity", path: "/useractivity" },
      { icon: <i className="ri-shield-user-fill"></i>, name: "User Access", path: "/useraccess" },
      { icon: <i className="ri-briefcase-fill"></i>, name: "Recruitment", dropdown: [
        { name: "Dashboard", path: "/recruitment-dashboard" },
        { name: "Jobs", path: "/job-post" },
        { name: "Post New Job", path: "/post-new-job" },
        { name: "Job Positions Status", path: "/job-positions-status" },
        { name: "Job Applicants", path: "/job-applicants" },
        { name: "Score Board", path: "/score" },
        { name: "Assessments", path: "/assessment-manager" },
        { name: "New Assessment", path: "/new-assessment" },
        { name: "Documents", path: "/personal-documents" },
        { name: "Medical Certificates", path: "/all-medical-certificates" },
        { name: "Employee Journey", path: "/employee-journey" },
        { name: "Resignations", path: "/employee-resignation" },
      ]},
      { icon: <i className="ri-logout-box-r-line"></i>, name: "Logout", action: handleLogout },
    ];
  };

  const elements = userRole === 'client' ? getClientMenuItems() : getAdminMenuItems();

  const handleItemClick = (path, action) => {
    if (path) navigate(path);
    if (action) action();
    setOpenDropdown(null);
    setOpenSubDropdown({});
    setHoveredItem(null);
  };

  const handleDropdownItemClick = (path) => {
    navigate(path);
    setOpenDropdown(null);
    setOpenSubDropdown({});
    setHoveredItem(null);
  };

  const getHeaderTitle = () => {
    if (isCollapsed && !isMobile) return 'TM';
    return 'Team Management';
  };

  const getFooterText = () => 'System v2.0';

  return (
    <>
      {isMobile && !isCollapsed && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-40"
          onClick={() => {
            if (onLinkClick) onLinkClick();
            setOpenDropdown(null);
            setOpenSubDropdown({});
          }}
        />
      )}

      {isCollapsed && hoveredItem && !isMobile && (
        <div
          className="fixed z-[100] bg-[#1E40AF] text-white text-sm px-3 py-2 rounded-md shadow-lg pointer-events-none border border-blue-700"
          style={{ left: `${tooltipPosition.x}px`, top: `${tooltipPosition.y}px` }}
        >
          {hoveredItem}
        </div>
      )}

      <div
        className={`fixed top-0 left-0 h-full bg-[#1E40AF] text-white z-50 transition-all duration-300 border-r border-blue-800/50
        ${isMobile ? (isCollapsed ? "-translate-x-full w-52" : "translate-x-0 w-52") : (isCollapsed ? "w-16" : "w-52")}`}
      >
        {/* Header */}
        <div className="flex items-center justify-center px-3 font-bold tracking-tight border-b h-14 bg-blue-900/40 border-blue-700/50">
          {isCollapsed && !isMobile ? (
            <span className="text-xl text-emerald-300">{getHeaderTitle()}</span>
          ) : (
            <div className="flex flex-col w-full">
              <span className="text-xs uppercase tracking-[0.2em] font-medium text-blue-100 mb-0.5">
                {getHeaderTitle()}
              </span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-xs font-medium truncate text-blue-100/80">
                  {currentPage}
                </span>
                {userRole === 'client' && clientProducts.length > 0 && (
                  <>
                    <span className="text-blue-300">·</span>
                    <span className="text-[10px] text-emerald-300">
                      {clientProducts.length} Products
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Menu */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar" style={{ height: 'calc(100vh - 7rem)' }}>
          {elements.map((item, idx) => (
            <div key={idx}>
              {item.dropdown ? (
                <>
                  <div
                    className={`group flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
                      isDropdownActive(item.dropdown)
                        ? "bg-emerald-600/80 text-white shadow-lg"
                        : openDropdown === item.name
                        ? "bg-blue-700/70"
                        : "hover:bg-blue-700/60"
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.dropdown && item.dropdown.length > 0) {
                        navigate(item.dropdown[0].path);
                        setOpenDropdown(null);
                        setOpenSubDropdown({});
                        setHoveredItem(null);
                      }
                    }}
                    onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
                    onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
                    onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`text-lg transition-colors duration-200 ${
                        isDropdownActive(item.dropdown)
                          ? "text-white"
                          : openDropdown === item.name
                          ? "text-emerald-300"
                          : "text-blue-100 group-hover:text-emerald-300"
                      }`}>
                        {item.icon}
                      </span>
                      {!isCollapsed && <span className="text-[14px] font-medium leading-none">{item.name}</span>}
                    </div>
                    {!isCollapsed && (
                      <div className="flex items-center gap-1">
                        {isDropdownActive(item.dropdown) && <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>}
                        <FaChevronDown
                          onClick={(e) => toggleDropdown(e, item.name)}
                          className={`text-xs transition-transform duration-300 p-0 hover:bg-blue-600/50 rounded cursor-pointer ${
                            isDropdownActive(item.dropdown)
                              ? "text-white"
                              : openDropdown === item.name
                              ? "text-emerald-300"
                              : "text-blue-300 hover:text-white"
                          } ${openDropdown === item.name ? "rotate-180" : ""}`}
                          style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                        />
                      </div>
                    )}
                  </div>
                  {openDropdown === item.name && !isCollapsed && (
                    <ul className="mt-0.5 space-y-0.5">
                      {item.dropdown.map((sub, i) => (
                        <li key={i}>
                          {sub.submenu ? (
                            <div>
                              <div
                                onClick={(e) => toggleSubDropdown(e, item.name, sub.name)}
                                className={`flex items-center justify-between py-1 text-[13px] transition-colors pl-8 pr-2 rounded cursor-pointer ${
                                  sub.submenu?.some(s => isActive(s.path))
                                    ? "text-emerald-300 font-semibold"
                                    : "text-blue-100 hover:text-emerald-300"
                                }`}
                              >
                                <span>{sub.name}</span>
                                <FaChevronDown className={`text-[10px] transition-transform duration-200 ${
                                  openSubDropdown[item.name]?.[sub.name] ? "rotate-180" : ""
                                }`} />
                              </div>
                              {openSubDropdown[item.name]?.[sub.name] && (
                                <ul className="ml-4 space-y-0.5">
                                  {sub.submenu.map((subItem, j) => (
                                    <li key={j}>
                                      <Link
                                        to={subItem.path}
                                        onClick={() => handleDropdownItemClick(subItem.path)}
                                        className={`block py-1 text-[12px] transition-colors pl-8 no-underline ${
                                          isActive(subItem.path)
                                            ? "text-emerald-300 font-semibold"
                                            : "text-blue-100/80 hover:text-emerald-300"
                                        }`}
                                      >
                                        <div className="flex items-center gap-2">
                                          {isActive(subItem.path) && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>}
                                          {subItem.name}
                                        </div>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ) : (
                            <Link
                              to={sub.path}
                              onClick={() => handleDropdownItemClick(sub.path)}
                              className={`block py-1 text-[13px] transition-colors pl-8 no-underline ${
                                isActive(sub.path)
                                  ? "text-emerald-300 font-semibold"
                                  : "text-blue-100 hover:text-emerald-300"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {isActive(sub.path) && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>}
                                {sub.name}
                              </div>
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div
                  onClick={() => handleItemClick(item.path, item.action)}
                  onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
                  onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
                  onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
                  className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
                    isActive(item.path)
                      ? "bg-emerald-600/80 text-white shadow-lg"
                      : "hover:bg-blue-700/60"
                  }`}
                >
                  <span className={`text-lg transition-colors duration-200 ${
                    isActive(item.path)
                      ? "text-white"
                      : "text-blue-100 group-hover:text-emerald-300"
                  }`}>
                    {item.icon}
                  </span>
                  {!isCollapsed && (
                    <div className="flex items-center flex-1 min-w-0 gap-2">
                      <span className="text-[14px] font-medium leading-none truncate">{item.name}</span>
                      {isActive(item.path) && <div className="w-2 h-2 ml-auto rounded-full bg-emerald-300 animate-pulse"></div>}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-3 text-[10px] text-blue-200/60 border-t border-blue-700/50 bg-blue-900/20">
          {!isCollapsed ? (
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <p className="font-semibold tracking-wider uppercase text-blue-200/80">{getFooterText()}</p>
                <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-600/20 rounded">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                  <span className="text-[9px] text-emerald-300 font-medium">Active</span>
                </div>
              </div>
              <p>© 2026 Timely Health</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-3 h-3 mx-auto mb-1 rounded-full bg-emerald-400 animate-pulse"></div>
              <span>©</span>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        :global(.no-underline) { text-decoration: none !important; }
        :global(a) { text-decoration: none !important; }
      `}</style>
    </>
  );
};

export default Sidebar;