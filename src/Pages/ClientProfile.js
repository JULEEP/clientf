import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, Building, MapPin, Calendar, Clock, Package, Layers,
  CreditCard, CheckCircle, AlertCircle, Copy, Hash, Briefcase, DollarSign,
  Calendar as CalendarIcon, Shield, Award, Globe, Upload, FileText, 
  IdCard, Camera, X, RefreshCw
} from 'lucide-react';
import axios from 'axios';

const ClientProfilePage = () => {
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  
  // KYC States
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycLoading, setKycLoading] = useState(false);
  const [kycData, setKycData] = useState({
    aadhaarFront: null,
    aadhaarBack: null,
    panCard: null,
    aadhaarNumber: '',
    panNumber: ''
  });
  const [kycStatus, setKycStatus] = useState(null);
  const [kycMessage, setKycMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const API_BASE_URL = 'http://localhost:5005/api';

  useEffect(() => {
    fetchClientData();
    fetchKycStatus();
  }, []);

  const fetchClientData = async () => {
    setLoading(true);
    setError(null);
    try {
      const clientId = localStorage.getItem('clientId');
      const token = localStorage.getItem('clientToken');
      
      if (!clientId) {
        setError('Client ID not found. Please login again.');
        setLoading(false);
        return;
      }
      
      const response = await axios.get(`${API_BASE_URL}/clients/singleclient/${clientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setClientData(response.data.data);
      } else {
        setError('Failed to fetch client data');
      }
    } catch (err) {
      console.error('Error fetching client:', err);
      setError(err.response?.data?.message || 'Error fetching client data');
    } finally {
      setLoading(false);
    }
  };

  const fetchKycStatus = async () => {
    try {
      const clientId = localStorage.getItem('clientId');
      const token = localStorage.getItem('clientToken');
      const response = await axios.get(`${API_BASE_URL}/clients/kyc-status/${clientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setKycStatus(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching KYC status:', err);
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        setKycMessage('Please upload JPG, PNG, or PDF file only');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setKycMessage('File size should be less than 5MB');
        return;
      }
      setKycData(prev => ({ ...prev, [type]: file }));
      setKycMessage('');
    }
  };

  const handleKycInputChange = (e) => {
    const { name, value } = e.target;
    setKycData(prev => ({ ...prev, [name]: value }));
  };

  const handleKycSubmit = async () => {
    if (!kycData.aadhaarFront || !kycData.aadhaarBack || !kycData.panCard) {
      setKycMessage('Please upload all required documents');
      return;
    }
    if (!kycData.aadhaarNumber || kycData.aadhaarNumber.length !== 12) {
      setKycMessage('Please enter valid 12-digit Aadhaar Number');
      return;
    }
    if (!kycData.panNumber || kycData.panNumber.length !== 10) {
      setKycMessage('Please enter valid 10-digit PAN Number');
      return;
    }

    setKycLoading(true);
    setKycMessage('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('aadhaarFront', kycData.aadhaarFront);
      formData.append('aadhaarBack', kycData.aadhaarBack);
      formData.append('panCard', kycData.panCard);
      formData.append('aadhaarNumber', kycData.aadhaarNumber);
      formData.append('panNumber', kycData.panNumber);
      formData.append('clientId', localStorage.getItem('clientId'));

      const token = localStorage.getItem('clientToken');
      const response = await axios.post(`${API_BASE_URL}/clients/kyc-submit`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });

      if (response.data.success) {
        setKycMessage('KYC documents submitted successfully! Awaiting verification.');
        setKycStatus({ status: 'pending', message: 'KYC under review' });
        setTimeout(() => {
          setShowKycModal(false);
          setKycData({
            aadhaarFront: null,
            aadhaarBack: null,
            panCard: null,
            aadhaarNumber: '',
            panNumber: ''
          });
        }, 2000);
      } else {
        setKycMessage(response.data.message || 'Failed to submit KYC');
      }
    } catch (err) {
      console.error('KYC submission error:', err);
      setKycMessage(err.response?.data?.message || 'Error submitting KYC documents');
    } finally {
      setKycLoading(false);
      setUploadProgress(0);
    }
  };

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysRemaining = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getKycBadge = () => {
    if (!kycStatus) {
      return { text: 'Not Submitted', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle size={14} /> };
    }
    switch(kycStatus.status) {
      case 'verified':
        return { text: 'Verified', color: 'bg-green-100 text-green-800', icon: <CheckCircle size={14} /> };
      case 'pending':
        return { text: 'Pending Verification', color: 'bg-yellow-100 text-yellow-800', icon: <Clock size={14} /> };
      case 'rejected':
        return { text: 'Rejected', color: 'bg-red-100 text-red-800', icon: <AlertCircle size={14} /> };
      default:
        return { text: 'Not Submitted', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle size={14} /> };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error</h3>
          <p className="text-red-600">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!clientData) return null;

  // Parse location
  let locationObj = {};
  try {
    locationObj = typeof clientData.location === 'string' 
      ? JSON.parse(clientData.location) 
      : clientData.location || {};
  } catch(e) {}

  const kycBadge = getKycBadge();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-gray-500 mt-2">View and manage your account information</p>
        </motion.div>

        {/* Profile Header Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6"
        >
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold border-2 border-white">
                {clientData.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{clientData.name}</h2>
                <p className="text-white/80">{clientData.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Hash size={14} />
                  <span className="text-sm">Client ID: {clientData.clientId}</span>
                  <button onClick={() => handleCopy(clientData.clientId, 'clientId')} className="p-1 hover:bg-white/20 rounded transition">
                    {copiedField === 'clientId' ? <CheckCircle size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Basic Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Completion */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg p-5"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-800">Profile Completion</h3>
                </div>
                <span className="text-2xl font-bold text-blue-600">{clientData.profileCompletionPercentage || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${clientData.profileCompletionPercentage || 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Complete your profile to get better service recommendations</p>
            </motion.div>

            {/* Personal Information */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-lg p-5"
            >
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User size={18} className="text-blue-600" />
                Personal Information
              </h3>
              <div className="space-y-3">
                <InfoRow icon={<User size={16} />} label="Full Name" value={clientData.name} onCopy={() => handleCopy(clientData.name, 'name')} copied={copiedField === 'name'} />
                <InfoRow icon={<Mail size={16} />} label="Email" value={clientData.email} onCopy={() => handleCopy(clientData.email, 'email')} copied={copiedField === 'email'} />
                <InfoRow icon={<Phone size={16} />} label="Mobile Number" value={clientData.mobile} onCopy={() => handleCopy(clientData.mobile, 'mobile')} copied={copiedField === 'mobile'} />
                <InfoRow icon={<Building size={16} />} label="Company Name" value={clientData.companyName || 'N/A'} onCopy={() => clientData.companyName && handleCopy(clientData.companyName, 'company')} copied={copiedField === 'company'} />
              </div>
            </motion.div>

            {/* Address Information */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl shadow-lg p-5"
            >
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-green-600" />
                Address Details
              </h3>
              <div className="space-y-3">
                <InfoRow icon={<MapPin size={16} />} label="Address" value={locationObj.address || 'N/A'} />
                <div className="grid grid-cols-2 gap-3">
                  <InfoRow icon={<Building size={16} />} label="City" value={locationObj.city || 'N/A'} />
                  <InfoRow icon={<Building size={16} />} label="State" value={locationObj.state || 'N/A'} />
                  <InfoRow icon={<Hash size={16} />} label="Pincode" value={locationObj.pincode || 'N/A'} />
                  <InfoRow icon={<Globe size={16} />} label="Country" value={locationObj.country || 'N/A'} />
                </div>
              </div>
            </motion.div>

            {/* Account Information */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-lg p-5"
            >
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Shield size={18} className="text-purple-600" />
                Account Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow icon={<Briefcase size={16} />} label="Employees Count" value={clientData.employeesCount || 0} />
                <InfoRow icon={<CalendarIcon size={16} />} label="Member Since" value={formatDate(clientData.createdAt)} />
                <InfoRow icon={<Clock size={16} />} label="Last Updated" value={formatDateTime(clientData.updatedAt)} />
                {clientData.activationDate && (
                  <InfoRow icon={<Award size={16} />} label="Activated On" value={formatDate(clientData.activationDate)} />
                )}
                <InfoRow icon={<DollarSign size={16} />} label="Total Paid" value={`₹${clientData.totalPaidAmount || 0}`} />
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Shield size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">Account Status</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    clientData.status === 'active' ? 'bg-green-100 text-green-800' : 
                    clientData.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {clientData.status}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Products, Packages & KYC */}
          <div className="space-y-6">
            {/* KYC Section */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-xl shadow-lg p-5"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <IdCard size={18} className="text-blue-600" />
                  KYC Verification
                </h3>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${kycBadge.color}`}>
                  {kycBadge.icon}
                  <span>{kycBadge.text}</span>
                </div>
              </div>
              
              {kycStatus?.status === 'verified' ? (
                <div className="text-center py-4">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-green-600 font-medium">Your KYC is Verified!</p>
                  <p className="text-xs text-gray-500 mt-1">You have access to all features</p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-600 mb-4">
                    Complete your KYC to unlock all features and services.
                  </p>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Aadhaar Card</span>
                      <span className={kycData.aadhaarFront ? 'text-green-600' : 'text-gray-400'}>
                        {kycData.aadhaarFront ? '✓ Uploaded' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">PAN Card</span>
                      <span className={kycData.panCard ? 'text-green-600' : 'text-gray-400'}>
                        {kycData.panCard ? '✓ Uploaded' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  {kycStatus?.status === 'rejected' && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-3">
                      <p className="text-xs text-red-600">{kycStatus.message || 'KYC was rejected. Please resubmit.'}</p>
                    </div>
                  )}
                  <button
                    onClick={() => setShowKycModal(true)}
                    className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition text-sm flex items-center justify-center gap-2"
                  >
                    <Upload size={16} />
                    {kycStatus?.status === 'rejected' ? 'Resubmit KYC' : 'Complete KYC'}
                  </button>
                </>
              )}
            </motion.div>

            {/* Payment Information */}
            {clientData.paymentDetails && clientData.paymentDetails.razorpayPaymentId && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-lg p-5"
              >
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <CreditCard size={18} className="text-blue-600" />
                  Payment Info
                </h3>
                <div className="space-y-2">
                  <InfoRow icon={<CreditCard size={14} />} label="Transaction ID" value={clientData.paymentDetails.razorpayPaymentId?.slice(0, 15)} />
                  <InfoRow icon={<DollarSign size={14} />} label="Amount" value={`₹${clientData.paymentDetails.amount}`} />
                  <InfoRow icon={<Shield size={14} />} label="Status" value={clientData.paymentDetails.status} />
                  {clientData.paymentDetails.capturedAt && (
                    <InfoRow icon={<Calendar size={14} />} label="Captured At" value={formatDateTime(clientData.paymentDetails.capturedAt)} />
                  )}
                </div>
              </motion.div>
            )}

            {/* Purchased Products */}
            {clientData.accessibleProducts && clientData.accessibleProducts.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-xl shadow-lg p-5"
              >
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Package size={18} className="text-orange-600" />
                  Products ({clientData.accessibleProducts.length})
                </h3>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {clientData.accessibleProducts.map((product, idx) => {
                    const daysRemaining = getDaysRemaining(product.expiryDate);
                    const isExpired = daysRemaining !== null && daysRemaining < 0;
                    return (
                      <div key={idx} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-800">{product.name}</p>
                            <p className="text-xs text-gray-500">Code: {product.code}</p>
                          </div>
                          <span className="text-sm font-bold text-purple-600">₹{product.price}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs">
                          <span className="text-gray-500">Purchased: {formatDate(product.purchaseDate)}</span>
                          {product.expiryDate && (
                            <span className={isExpired ? 'text-red-500' : daysRemaining <= 7 ? 'text-orange-500' : 'text-gray-500'}>
                              Expires: {formatDate(product.expiryDate)}
                              {!isExpired && daysRemaining !== null && ` (${daysRemaining} days left)`}
                              {isExpired && ' (Expired)'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Purchased Packages */}
            {clientData.selectedPackages && clientData.selectedPackages.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl shadow-lg p-5"
              >
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Layers size={18} className="text-emerald-600" />
                  Packages ({clientData.selectedPackages.length})
                </h3>
                <div className="space-y-3">
                  {clientData.selectedPackages.map((pkg, idx) => {
                    const daysRemaining = getDaysRemaining(pkg.expiryDate);
                    const isExpired = daysRemaining !== null && daysRemaining < 0;
                    return (
                      <div key={idx} className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-800">{pkg.name}</p>
                            <p className="text-xs text-gray-500">Duration: {pkg.duration} | Logins: {pkg.loginCount}</p>
                          </div>
                          <span className="text-sm font-bold text-emerald-600">₹{pkg.price}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs">
                          <span className="text-gray-500">Purchased: {formatDate(pkg.purchaseDate)}</span>
                          {pkg.expiryDate && (
                            <span className={isExpired ? 'text-red-500' : daysRemaining <= 7 ? 'text-orange-500' : 'text-gray-500'}>
                              Expires: {formatDate(pkg.expiryDate)}
                              {!isExpired && daysRemaining !== null && ` (${daysRemaining} days left)`}
                              {isExpired && ' (Expired)'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* KYC Modal */}
      {showKycModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-5 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">KYC Verification</h2>
                  <p className="text-white/80 text-sm mt-1">Upload your documents for verification</p>
                </div>
                <button
                  onClick={() => setShowKycModal(false)}
                  className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {kycMessage && (
                <div className={`p-3 rounded-lg text-sm ${kycMessage.includes('successfully') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {kycMessage}
                </div>
              )}

              {/* Aadhaar Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Aadhaar Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="aadhaarNumber"
                  value={kycData.aadhaarNumber}
                  onChange={handleKycInputChange}
                  placeholder="Enter 12-digit Aadhaar Number"
                  maxLength="12"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
                />
                <p className="text-xs text-gray-500 mt-1">Enter the 12-digit number on your Aadhaar card</p>
              </div>

              {/* PAN Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  PAN Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="panNumber"
                  value={kycData.panNumber}
                  onChange={handleKycInputChange}
                  placeholder="Enter 10-digit PAN Number"
                  maxLength="10"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
                />
                <p className="text-xs text-gray-500 mt-1">Enter the 10-character PAN number (e.g., ABCDE1234F)</p>
              </div>

              {/* Aadhaar Front Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Aadhaar Card (Front) <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-blue-500 transition">
                  <input
                    type="file"
                    id="aadhaarFront"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleFileChange(e, 'aadhaarFront')}
                    className="hidden"
                  />
                  <label htmlFor="aadhaarFront" className="cursor-pointer flex flex-col items-center">
                    <Camera size={32} className="text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {kycData.aadhaarFront ? kycData.aadhaarFront.name : 'Click to upload Aadhaar Front'}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                  </label>
                </div>
              </div>

              {/* Aadhaar Back Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Aadhaar Card (Back) <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-blue-500 transition">
                  <input
                    type="file"
                    id="aadhaarBack"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleFileChange(e, 'aadhaarBack')}
                    className="hidden"
                  />
                  <label htmlFor="aadhaarBack" className="cursor-pointer flex flex-col items-center">
                    <Camera size={32} className="text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {kycData.aadhaarBack ? kycData.aadhaarBack.name : 'Click to upload Aadhaar Back'}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                  </label>
                </div>
              </div>

              {/* PAN Card Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  PAN Card <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-blue-500 transition">
                  <input
                    type="file"
                    id="panCard"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleFileChange(e, 'panCard')}
                    className="hidden"
                  />
                  <label htmlFor="panCard" className="cursor-pointer flex flex-col items-center">
                    <FileText size={32} className="text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {kycData.panCard ? kycData.panCard.name : 'Click to upload PAN Card'}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                  </label>
                </div>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setShowKycModal(false)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleKycSubmit}
                  disabled={kycLoading}
                  className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition flex items-center justify-center gap-2"
                >
                  {kycLoading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      Submit KYC
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// Helper Component
const InfoRow = ({ icon, label, value, onCopy, copied }) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-100">
    <div className="flex items-center gap-2">
      <span className="text-gray-400">{icon}</span>
      <span className="text-sm text-gray-600">{label}:</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-800">{value}</span>
      {onCopy && (
        <button onClick={onCopy} className="p-1 hover:bg-gray-100 rounded transition">
          {copied ? <CheckCircle size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400" />}
        </button>
      )}
    </div>
  </div>
);

export default ClientProfilePage;