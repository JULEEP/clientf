import { countries } from 'countries-list';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Phone, Building, Lock, MapPin, 
  CheckCircle, AlertCircle, ArrowRight, ArrowLeft, 
  ShoppingBag, Sparkles, Users, Briefcase, Home, Search, 
  Layers, Ticket, Percent, Calendar, Tag, Package as PackageIcon,
  Copy, X, Box, Hash, PartyPopper, Gift as GiftIcon,
  Star, Shield, Zap, Award, TrendingUp, Gem, Crown, Rocket, CreditCard
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:5005/api';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const styles = `
  @keyframes blob {
    0% { transform: translate(0px, 0px) scale(1); }
    33% { transform: translate(30px, -50px) scale(1.1); }
    66% { transform: translate(-20px, 20px) scale(0.9); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  .animate-blob { animation: blob 7s infinite; }
  .animation-delay-2000 { animation-delay: 2s; }
  .animation-delay-4000 { animation-delay: 4s; }
  .animate-float { animation: float 3s ease-in-out infinite; }
`;

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [workflow, setWorkflow] = useState(null);
  const [showWorkflowPopup, setShowWorkflowPopup] = useState(true);
  const [selectionMode, setSelectionMode] = useState('products');
  const [allCoupons, setAllCoupons] = useState([]);
  const [copiedCoupon, setCopiedCoupon] = useState(null);
  const [expandedPackage, setExpandedPackage] = useState(null);
  
  const [formData, setFormData] = useState({
    fullName: '', email: '', mobileNumber: '', password: '', confirmPassword: '',
    companyName: '', numberOfEmployees: '', address: '', pincode: '', city: '', state: '', country: null,
  });
  
  const [products, setProducts] = useState([]);
  const [packages, setPackages] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPincodeLoading, setIsPincodeLoading] = useState(false);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [isPackagesLoading, setIsPackagesLoading] = useState(false);
  const [showSuccessPage, setShowSuccessPage] = useState(false);
  const [registrationData, setRegistrationData] = useState(null);
  const navigate = useNavigate();

  const productGradients = [
    'from-purple-600 via-pink-600 to-red-600',
    'from-blue-600 via-cyan-600 to-teal-600',
    'from-orange-600 via-amber-600 to-yellow-600',
    'from-green-600 via-emerald-600 to-teal-600',
    'from-indigo-600 via-purple-600 to-pink-600',
    'from-rose-600 via-red-600 to-orange-600',
    'from-fuchsia-600 via-purple-600 to-blue-600',
    'from-cyan-600 via-teal-600 to-green-600',
  ];
  
  const packageGradients = [
    'from-emerald-600 via-teal-600 to-cyan-600',
    'from-violet-600 via-purple-600 to-fuchsia-600',
    'from-amber-600 via-yellow-600 to-orange-600',
    'from-sky-600 via-blue-600 to-indigo-600',
    'from-rose-600 via-pink-600 to-fuchsia-600',
    'from-lime-600 via-green-600 to-emerald-600',
  ];

  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchPackages();
    fetchAllCoupons();
    loadRazorpayScript();
  }, []);

  const fetchProducts = async () => {
    setIsProductsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/clients/products`);
      const data = await response.json();
      if (data.success && data.products) {
        const sortedProducts = [...data.products].sort((a, b) => {
          if (a.price === 0 && b.price !== 0) return -1;
          if (a.price !== 0 && b.price === 0) return 1;
          return a.price - b.price;
        });
        setProducts(sortedProducts);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setIsProductsLoading(false);
    }
  };

  const fetchPackages = async () => {
    setIsPackagesLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/clients/allpackages`);
      const data = await response.json();
      if (data.success && data.packages) {
        // Sort packages by price as well
        const sortedPackages = [...data.packages].sort((a, b) => (a.price || 0) - (b.price || 0));
        setPackages(sortedPackages);
      }
    } catch (err) {
      console.error('Error fetching packages:', err);
    } finally {
      setIsPackagesLoading(false);
    }
  };

  const fetchAllCoupons = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/coupons/allcoupons`);
      const data = await response.json();
      if (data.success && data.coupons) {
        setAllCoupons(data.coupons);
      }
    } catch (err) {
      console.error('Error fetching coupons:', err);
    }
  };

  const handleCopyCouponCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 2000);
  };

  const handleApplyCoupon = (coupon) => {
    setSelectedCoupon(coupon);
    let discount = 0;
    const total = calculateTotalAmount();
    
    if (coupon.discountType === 'percentage') {
      discount = total * coupon.discountValue / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }
    
    setCouponDiscount(discount);
    setCouponApplied(true);
  };

  const handleRemoveCoupon = () => {
    setSelectedCoupon(null);
    setCouponApplied(false);
    setCouponDiscount(0);
  };

  const countryOptions = Object.entries(countries).map(([code, country]) => ({
    value: code, label: country.name, phone: country.phone
  })).sort((a, b) => a.label.localeCompare(b.label));

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mobileNumber') {
      const numbersOnly = value.replace(/[^0-9]/g, '');
      if (numbersOnly.length <= 10) {
        setFormData({ ...formData, [name]: numbersOnly });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleCountryChange = (selectedOption) => {
    setFormData({ ...formData, country: selectedOption });
  };

  const handleProductToggle = (product) => {
    setSelectedProducts(prev => {
      if (prev.find(p => p._id === product._id)) {
        return prev.filter(p => p._id !== product._id);
      } else {
        return [...prev, product];
      }
    });
  };

  const handlePackageToggle = (pkg) => {
    setSelectedPackages(prev => {
      if (prev.find(p => p._id === pkg._id)) {
        return prev.filter(p => p._id !== pkg._id);
      } else {
        return [...prev, pkg];
      }
    });
  };

  const fetchPincodeDetails = async (pincode) => {
    if (pincode.length === 6) {
      setIsPincodeLoading(true);
      try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        const data = await response.json();
        if (data[0].Status === 'Success') {
          const postOffice = data[0].PostOffice[0];
          setFormData(prev => ({ ...prev, city: postOffice.District, state: postOffice.State }));
          setError('');
        } else {
          setError('Invalid Pincode');
        }
      } catch (err) {
        setError('Failed to fetch location details');
      } finally {
        setIsPincodeLoading(false);
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.pincode && formData.pincode.length === 6) {
        fetchPincodeDetails(formData.pincode);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.pincode]);

  const calculateTotalAmount = () => {
    let total = 0;
    total += selectedProducts.reduce((sum, p) => sum + (p.price || 0), 0);
    total += selectedPackages.reduce((sum, p) => sum + (p.price || 0), 0);
    
    if (couponApplied && selectedCoupon) {
      if (selectedCoupon.discountType === 'percentage') {
        let discountAmount = total * selectedCoupon.discountValue / 100;
        if (selectedCoupon.maxDiscount && discountAmount > selectedCoupon.maxDiscount) {
          discountAmount = selectedCoupon.maxDiscount;
        }
        total = total - discountAmount;
      } else {
        total = Math.max(0, total - selectedCoupon.discountValue);
      }
    }
    return Math.max(0, total);
  };

  const validateForm = () => {
    if (!formData.fullName) { setError('Please enter full name'); return false; }
    if (!formData.email) { setError('Please enter email'); return false; }
    if (!formData.mobileNumber || formData.mobileNumber.length !== 10) { setError('Please enter valid 10-digit mobile number'); return false; }
    if (!formData.password || formData.password.length < 6) { setError('Password must be at least 6 characters'); return false; }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return false; }
    if (!formData.companyName) { setError('Please enter company name'); return false; }
    if (!formData.numberOfEmployees) { setError('Please select number of employees'); return false; }
    if (!formData.country) { setError('Please select country'); return false; }
    if (!formData.address) { setError('Please enter address'); return false; }
    if (!formData.pincode || formData.pincode.length !== 6) { setError('Please enter valid 6-digit pincode'); return false; }
    if (!formData.city || !formData.state) { setError('Please enter valid pincode to fetch city and state'); return false; }
    if (selectedProducts.length === 0 && selectedPackages.length === 0) { setError('Please select at least one product or package'); return false; }
    return true;
  };

  const nextStep = () => {
    if (workflow === 'formFirst' && step === 1) {
      if (!formData.fullName || !formData.email || !formData.mobileNumber || !formData.password || !formData.companyName) {
        setError('Please fill all required fields');
        return;
      }
      setStep(2);
      setError('');
    } else if (workflow === 'selectFirst' && step === 1) {
      if (selectedProducts.length === 0 && selectedPackages.length === 0) {
        setError('Please select at least one product or package');
        return;
      }
      setStep(2);
      setError('');
    }
  };

  const prevStep = () => {
    setStep(1);
    setError('');
  };

  const getEmployeesCount = () => {
    switch(formData.numberOfEmployees) {
      case '1-10': return 5;
      case '11-50': return 30;
      case '51-200': return 125;
      case '201-500': return 350;
      case '501-1000': return 750;
      case '1000+': return 1500;
      default: return 0;
    }
  };

  const getLocationObj = () => ({
    address: formData.address, 
    city: formData.city, 
    state: formData.state,
    pincode: formData.pincode, 
    country: formData.country ? formData.country.label : ''
  });

  // MAIN SUBMIT FUNCTION - JSON format
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setError('');
    setIsLoading(true);

    const requestBody = {
      name: formData.fullName,
      email: formData.email,
      mobile: formData.mobileNumber,
      password: formData.password,
      companyName: formData.companyName,
      noOfEmployees: getEmployeesCount(),
      location: JSON.stringify(getLocationObj()),
      selectedProducts: JSON.stringify(selectedProducts.map(p => p._id)),
      selectedPackages: JSON.stringify(selectedPackages.map(p => p._id)),
      couponCode: selectedCoupon?.code || null,
      transactionId: null
    };

    console.log('📤 Sending request:', requestBody);

    try {
      const response = await fetch(`${API_BASE_URL}/clients/addclient`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      console.log('📥 Response:', data);

      if (response.ok) {
        if (data.requiresPayment && data.razorpayOrder) {
          // Open Razorpay
          const razorpayOptions = {
            key: 'rzp_test_BxtRNvflG06PTV',
            amount: data.razorpayOrder.amount,
            currency: data.razorpayOrder.currency,
            name: 'Client Registration',
            description: `Registration for ${formData.companyName}`,
            order_id: data.razorpayOrder.id,
            prefill: {
              name: formData.fullName,
              email: formData.email,
              contact: formData.mobileNumber
            },
            handler: async function(paymentResponse) {
              setIsLoading(true);
              // Second call with transactionId
              const finalRequestBody = {
                name: formData.fullName,
                email: formData.email,
                mobile: formData.mobileNumber,
                password: formData.password,
                companyName: formData.companyName,
                noOfEmployees: getEmployeesCount(),
                location: JSON.stringify(getLocationObj()),
                selectedProducts: JSON.stringify(selectedProducts.map(p => p._id)),
                selectedPackages: JSON.stringify(selectedPackages.map(p => p._id)),
                couponCode: selectedCoupon?.code || null,
                transactionId: paymentResponse.razorpay_payment_id
              };
              
              const finalRes = await fetch(`${API_BASE_URL}/clients/addclient`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalRequestBody)
              });
              
              const finalData = await finalRes.json();
              if (finalRes.ok) {
                setRegistrationData(finalData.client);
                setShowSuccessPage(true);
              } else {
                setError(finalData.message || 'Registration failed');
              }
              setIsLoading(false);
            },
            modal: {
              ondismiss: function() {
                setError('Payment cancelled');
                setIsLoading(false);
              }
            }
          };
          
          const razorpayInstance = new window.Razorpay(razorpayOptions);
          razorpayInstance.open();
        } else {
          // No payment required
          setRegistrationData(data.client);
          setShowSuccessPage(true);
        }
      } else {
        throw new Error(data.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWorkflowChoice = (choice) => {
    setWorkflow(choice);
    setShowWorkflowPopup(false);
    setStep(1);
  };

  const SuccessPage = () => (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center min-h-screen px-4 py-12 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="relative bg-gradient-to-r from-green-500 via-blue-500 to-purple-600 p-8 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full mb-4 shadow-lg">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white">Congratulations!</h1>
          <p className="text-white/90 mt-2">Welcome to our platform</p>
        </div>
        <div className="p-8">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-r-lg">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <strong>Account Under Review</strong><br />
                  Your account is pending admin approval. You will receive an email once approved.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 mb-6">
            <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Registration Details:
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Client ID:</span>
                <span className="font-mono">{registrationData?.clientId || 'Pending'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Name:</span>
                <span>{formData.fullName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Company:</span>
                <span>{formData.companyName}</span>
              </div>
              {calculateTotalAmount() > 0 && (
                <div className="flex justify-between py-1">
                  <span className="font-medium text-green-600">Amount Paid:</span>
                  <span className="text-green-600 font-bold">₹{calculateTotalAmount()}</span>
                </div>
              )}
              {selectedCoupon && (
                <div className="flex justify-between py-1">
                  <span className="font-medium text-pink-600">Coupon Applied:</span>
                  <span className="text-pink-600 font-bold">{selectedCoupon.code}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={() => navigate('/login')} className="flex-1 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg transition-transform hover:scale-105">
              Go to Login
            </button>
            <button onClick={() => window.location.reload()} className="flex-1 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50">
              Register Another
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const formatPrice = (price) => price === 0 ? 'Free' : `₹${price}`;

  const ProductCard = ({ product, index }) => {
    const isSelected = selectedProducts.find(p => p._id === product._id);
    const gradient = productGradients[index % productGradients.length];
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ y: -5 }}
        className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
          isSelected ? 'ring-4 ring-purple-500 shadow-2xl scale-[1.02]' : 'hover:shadow-xl'
        }`}
        onClick={() => handleProductToggle(product)}
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-95`}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>
        <div className="relative p-5 text-white">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="font-bold text-lg mb-1">{product.name}</h4>
              <p className="text-xs text-white/80 line-clamp-2">{product.description?.substring(0, 80)}</p>
              <div className="flex gap-2 mt-2">
                <span className="text-[10px] px-2 py-0.5 bg-white/20 rounded-full">{product.code}</span>
                <span className="text-[10px] px-2 py-0.5 bg-white/20 rounded-full capitalize">{product.category}</span>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
              isSelected ? 'bg-white text-purple-600' : 'bg-white/30 text-white'
            }`}>
              {formatPrice(product.price)}
            </div>
          </div>
          {isSelected && (
            <div className="absolute top-2 right-2">
              <CheckCircle className="w-5 h-5 text-white drop-shadow-lg" />
            </div>
          )}
          <div className="absolute bottom-2 right-2 opacity-20">
            <PackageIcon className="w-12 h-12" />
          </div>
        </div>
      </motion.div>
    );
  };

  // Updated PackageCard component to show details and products
  const PackageCard = ({ pkg, index }) => {
    const isSelected = selectedPackages.find(p => p._id === pkg._id);
    const gradient = packageGradients[index % packageGradients.length];
    const [showDetails, setShowDetails] = useState(false);
    
    return (
      <>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          whileHover={{ y: -5 }}
          className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
            isSelected ? 'ring-4 ring-emerald-500 shadow-2xl scale-[1.02]' : 'hover:shadow-xl'
          }`}
          onClick={() => setShowDetails(true)} // Show details on click
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-95`}></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>
          <div className="relative p-5 text-white">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-1">{pkg.name}</h4>
                <p className="text-xs text-white/80 line-clamp-2">{pkg.description?.substring(0, 80)}</p>
                
                {/* Show product list directly in card */}
                <div className="mt-3 space-y-1">
                  <p className="text-xs font-semibold text-white/90">Products included:</p>
                  <div className="flex flex-wrap gap-1">
                    {pkg.products && pkg.products.length > 0 ? (
                      pkg.products.slice(0, 3).map((product, idx) => (
                        <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-white/20 rounded-full truncate max-w-[100px]">
                          {product.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] px-1.5 py-0.5 bg-white/20 rounded-full">No products</span>
                    )}
                    {pkg.products && pkg.products.length > 3 && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-white/20 rounded-full">
                        +{pkg.products.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-3 mt-2 text-xs text-white/70">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {pkg.loginCount || 1} Logins</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {pkg.duration || 'Monthly'}</span>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                isSelected ? 'bg-white text-emerald-600' : 'bg-white/30 text-white'
              }`}>
                {formatPrice(pkg.price)}
              </div>
            </div>
            {isSelected && (
              <div className="absolute top-2 right-2">
                <CheckCircle className="w-5 h-5 text-white drop-shadow-lg" />
              </div>
            )}
            <div className="absolute bottom-2 right-2 opacity-20">
              <Layers className="w-12 h-12" />
            </div>
          </div>
        </motion.div>

        {/* Details Modal */}
        {showDetails && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm" onClick={() => setShowDetails(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className={`bg-gradient-to-r ${gradient} p-5 sticky top-0`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-white">{pkg.name}</h3>
                    <p className="text-white/80 mt-1">{pkg.description}</p>
                  </div>
                  <button onClick={() => setShowDetails(false)} className="p-1 rounded-full bg-white/20 hover:bg-white/30">
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                  <div className="bg-purple-50 rounded-xl p-3 text-center">
                    <Tag className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-purple-600">₹{pkg.price}</p>
                    <p className="text-xs text-gray-500">Price</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <PackageIcon className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-blue-600">{pkg.products?.length || 0}</p>
                    <p className="text-xs text-gray-500">Products</p>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-3 text-center">
                    <Users className="w-5 h-5 text-orange-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-orange-600">{pkg.loginCount || 1}</p>
                    <p className="text-xs text-gray-500">Logins</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <Calendar className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xl font-bold text-green-600 capitalize">{pkg.duration || 'Monthly'}</p>
                    <p className="text-xs text-gray-500">Duration</p>
                  </div>
                </div>
                
                {/* Complete Products List */}
                <div className="mb-5">
                  <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <PackageIcon className="w-5 h-5 text-emerald-600" />
                    All Products in this Package
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {pkg.products && pkg.products.length > 0 ? (
                      pkg.products.map((product, idx) => (
                        <div key={idx} className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <span className="font-bold text-gray-800">{product.name}</span>
                              <p className="text-xs text-gray-500 mt-1">{product.description?.substring(0, 80)}</p>
                              {product.code && (
                                <span className="text-[10px] px-2 py-0.5 bg-gray-200 rounded-full mt-1 inline-block">
                                  {product.code}
                                </span>
                              )}
                            </div>
                            <span className="px-2 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-semibold ml-2">
                              {formatPrice(product.price)}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">No products available in this package</div>
                    )}
                  </div>
                </div>
                
                <button 
                  onClick={() => { 
                    handlePackageToggle(pkg); 
                    setShowDetails(false); 
                  }} 
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    isSelected 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : `bg-gradient-to-r ${gradient} text-white hover:shadow-lg`
                  }`}
                >
                  {isSelected ? 'Remove from Selection' : 'Add to Selection'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </>
    );
  };

  if (showSuccessPage) return <SuccessPage />;

  if (showWorkflowPopup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-purple-600" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white">Welcome to Our Platform!</h2>
            <p className="text-white/80 mt-2">Choose how you'd like to proceed</p>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={() => handleWorkflowChoice('formFirst')}
                className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl text-center hover:shadow-2xl transition-all">
                <User className="w-12 h-12 text-white mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white">Register First</h3>
                <p className="text-white/80 mt-2 text-sm">Fill your personal details first, then select products/packages</p>
                <div className="mt-4 flex items-center justify-center gap-2 text-white"><span>Start</span><ArrowRight className="w-4 h-4" /></div>
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={() => handleWorkflowChoice('selectFirst')}
                className="p-6 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl text-center hover:shadow-2xl transition-all">
                <ShoppingBag className="w-12 h-12 text-white mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white">Select Products/Packages First</h3>
                <p className="text-white/80 mt-2 text-sm">Choose your products/packages first, then complete registration</p>
                <div className="mt-4 flex items-center justify-center gap-2 text-white"><span>Browse</span><ArrowRight className="w-4 h-4" /></div>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
            <div className="flex items-center justify-between max-w-3xl mx-auto">
              <div className="flex-1 text-center">
                <div className={`relative flex items-center justify-center w-12 h-12 mx-auto rounded-full transition-all ${step === 1 ? 'bg-white text-blue-600 shadow-lg scale-110' : 'bg-white/30 text-white'}`}>
                  <span className="text-xl font-bold">1</span>
                  {step > 1 && <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"><CheckCircle className="w-3 h-3 text-white" /></div>}
                </div>
                <p className={`mt-2 text-sm font-medium ${step === 1 ? 'text-white' : 'text-white/70'}`}>
                  {workflow === 'formFirst' ? 'Personal Details' : 'Select Items'}
                </p>
              </div>
              <div className={`flex-1 h-0.5 ${step >= 2 ? 'bg-white' : 'bg-white/30'}`}></div>
              <div className="flex-1 text-center">
                <div className={`relative flex items-center justify-center w-12 h-12 mx-auto rounded-full transition-all ${step >= 2 ? 'bg-white text-purple-600 shadow-lg scale-110' : 'bg-white/30 text-white'}`}>
                  <span className="text-xl font-bold">2</span>
                </div>
                <p className={`mt-2 text-sm font-medium ${step >= 2 ? 'text-white' : 'text-white/70'}`}>
                  {workflow === 'formFirst' ? 'Select Products/Packages' : 'Personal Details'}
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12">
            {error && (
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="p-4 mb-6 text-sm text-red-700 bg-red-100 rounded-xl border-l-4 border-red-500 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /><span>{error}</span>
              </motion.div>
            )}

            {/* COUPON SECTION */}
            {allCoupons.length > 0 && step === 1 && workflow === 'selectFirst' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl p-4 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <GiftIcon className="w-5 h-5 animate-bounce" />
                  <span className="font-semibold">🎉 Special Offers Available! Apply any coupon:</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {allCoupons.map((coupon) => (
                    <div key={coupon._id} className="flex items-center gap-2 bg-white/20 backdrop-blur px-3 py-1.5 rounded-lg">
                      <span className="font-mono font-bold text-sm">{coupon.code}</span>
                      <button onClick={() => handleCopyCouponCode(coupon.code)} className="hover:scale-110 transition">
                        {copiedCoupon === coupon.code ? <CheckCircle className="w-3 h-3 text-green-300" /> : <Copy className="w-3 h-3" />}
                      </button>
                      <button onClick={() => handleApplyCoupon(coupon)} className="ml-1 text-xs bg-white/30 px-2 py-0.5 rounded hover:bg-white/40">Apply</button>
                    </div>
                  ))}
                </div>
                {couponApplied && (
                  <div className="mt-3 p-2 bg-green-500/30 rounded-lg flex justify-between items-center">
                    <span>Coupon Applied! You saved ₹{couponDiscount}</span>
                    <button onClick={handleRemoveCoupon} className="text-xs underline">Remove</button>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }} className="space-y-6">
                {workflow === 'formFirst' ? (
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><User className="w-5 h-5 text-blue-600" />Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium mb-2">Full Name *</label><input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="Enter full name" /></div>
                        <div><label className="block text-sm font-medium mb-2">Email *</label><input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="Enter email" /></div>
                        <div><label className="block text-sm font-medium mb-2">Mobile Number *</label><input type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} maxLength="10" className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" placeholder="10-digit mobile" /></div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Building className="w-5 h-5 text-green-600" />Company Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium mb-2">Company Name *</label><input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Company name" /></div>
                        <div><label className="block text-sm font-medium mb-2">Employees *</label><select name="numberOfEmployees" value={formData.numberOfEmployees} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl"><option value="">Select</option><option value="1-10">1-10</option><option value="11-50">11-50</option><option value="51-200">51-200</option><option value="201-500">201-500</option><option value="501-1000">501-1000</option><option value="1000+">1000+</option></select></div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Lock className="w-5 h-5 text-purple-600" />Security</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium mb-2">Password *</label><input type="password" name="password" value={formData.password} onChange={handleChange} minLength="6" className="w-full px-4 py-2 border rounded-xl" placeholder="Min 6 characters" /></div>
                        <div><label className="block text-sm font-medium mb-2">Confirm Password *</label><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Confirm password" /></div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-orange-600" />Address</h3>
                      <div className="space-y-4">
                        <div><label className="block text-sm font-medium mb-2">Address *</label><input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Street address" /></div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div><label className="block text-sm font-medium mb-2">Pincode *</label><input type="text" name="pincode" value={formData.pincode} onChange={handleChange} maxLength="6" className="w-full px-4 py-2 border rounded-xl" placeholder="6-digit pincode" /></div>
                          <div><label className="block text-sm font-medium mb-2">City *</label><input type="text" name="city" value={formData.city} readOnly className="w-full px-4 py-2 border rounded-xl bg-gray-50" /></div>
                          <div><label className="block text-sm font-medium mb-2">State *</label><input type="text" name="state" value={formData.state} readOnly className="w-full px-4 py-2 border rounded-xl bg-gray-50" /></div>
                        </div>
                        <div><label className="block text-sm font-medium mb-2">Country *</label><Select options={countryOptions} value={formData.country} onChange={handleCountryChange} isSearchable placeholder="Select country" /></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex gap-4 justify-center">
                      <button onClick={() => setSelectionMode('products')} className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${selectionMode === 'products' ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg' : 'bg-white text-gray-700 border-2 hover:border-purple-300'}`}>
                        <PackageIcon className="w-5 h-5" /> Products
                      </button>
                      <button onClick={() => setSelectionMode('packages')} className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${selectionMode === 'packages' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg' : 'bg-white text-gray-700 border-2 hover:border-emerald-300'}`}>
                        <Layers className="w-5 h-5" /> Packages
                      </button>
                    </div>

                    {selectionMode === 'products' && (
                      <div>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><PackageIcon className="w-5 h-5 text-purple-600" /> Select Products</h3>
                        {isProductsLoading ? (
                          <div className="text-center py-10"><div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {products.map((product, idx) => <ProductCard key={product._id} product={product} index={idx} />)}
                          </div>
                        )}
                      </div>
                    )}

                    {selectionMode === 'packages' && (
                      <div>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Layers className="w-5 h-5 text-emerald-600" /> Select Packages</h3>
                        {isPackagesLoading ? (
                          <div className="text-center py-10"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {packages.map((pkg, idx) => <PackageCard key={pkg._id} pkg={pkg} index={idx} />)}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl p-6 sticky bottom-4 shadow-lg">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> Order Summary</h3>
                      {selectedProducts.length > 0 && <div className="flex justify-between py-2 border-b"><span>Products ({selectedProducts.length})</span><span className="font-semibold">₹{selectedProducts.reduce((s, p) => s + (p.price || 0), 0)}</span></div>}
                      {selectedPackages.length > 0 && <div className="flex justify-between py-2 border-b"><span>Packages ({selectedPackages.length})</span><span className="font-semibold">₹{selectedPackages.reduce((s, p) => s + (p.price || 0), 0)}</span></div>}
                      {couponApplied && <div className="flex justify-between py-2 border-b text-green-600"><span>Coupon Discount</span><span>-₹{couponDiscount}</span></div>}
                      <div className="flex justify-between py-2 pt-3"><span className="text-lg font-bold">Total</span><span className="text-2xl font-bold text-blue-600">₹{calculateTotalAmount()}</span></div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {workflow === 'selectFirst' ? (
                    <div className="space-y-6">
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><User className="w-5 h-5 text-blue-600" />Personal Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div><input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Full Name *" /></div>
                          <div><input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Email *" /></div>
                          <div><input type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} maxLength="10" className="w-full px-4 py-2 border rounded-xl" placeholder="Mobile Number *" /></div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Building className="w-5 h-5 text-green-600" />Company Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div><input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Company Name *" /></div>
                          <div><select name="numberOfEmployees" value={formData.numberOfEmployees} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl"><option value="">Employees *</option><option value="1-10">1-10</option><option value="11-50">11-50</option><option value="51-200">51-200</option><option value="201-500">201-500</option><option value="501-1000">501-1000</option><option value="1000+">1000+</option></select></div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Lock className="w-5 h-5 text-purple-600" />Security</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div><input type="password" name="password" value={formData.password} onChange={handleChange} minLength="6" className="w-full px-4 py-2 border rounded-xl" placeholder="Password *" /></div>
                          <div><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Confirm Password *" /></div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-orange-600" />Address</h3>
                        <div className="space-y-4">
                          <div><input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" placeholder="Address *" /></div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div><input type="text" name="pincode" value={formData.pincode} onChange={handleChange} maxLength="6" className="w-full px-4 py-2 border rounded-xl" placeholder="Pincode *" /></div>
                            <div><input type="text" name="city" value={formData.city} readOnly className="w-full px-4 py-2 border rounded-xl bg-gray-50" placeholder="City" /></div>
                            <div><input type="text" name="state" value={formData.state} readOnly className="w-full px-4 py-2 border rounded-xl bg-gray-50" placeholder="State" /></div>
                          </div>
                          <div><Select options={countryOptions} value={formData.country} onChange={handleCountryChange} isSearchable placeholder="Country *" /></div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex gap-4 justify-center">
                        <button onClick={() => setSelectionMode('products')} className={`px-8 py-3 rounded-xl font-semibold flex items-center gap-2 ${selectionMode === 'products' ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg' : 'bg-white border-2'}`}>Products</button>
                        <button onClick={() => setSelectionMode('packages')} className={`px-8 py-3 rounded-xl font-semibold flex items-center gap-2 ${selectionMode === 'packages' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg' : 'bg-white border-2'}`}>Packages</button>
                      </div>
                      {selectionMode === 'products' && (
                        <div><h3 className="text-xl font-bold mb-4">Select Products</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {products.map((product, idx) => <ProductCard key={product._id} product={product} index={idx} />)}
                          </div>
                        </div>
                      )}
                      {selectionMode === 'packages' && (
                        <div><h3 className="text-xl font-bold mb-4">Select Packages</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {packages.map((pkg, idx) => <PackageCard key={pkg._id} pkg={pkg} index={idx} />)}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl p-6">
                    <h3 className="text-lg font-bold mb-4">Order Summary</h3>
                    {selectedProducts.length > 0 && <div className="flex justify-between py-2 border-b"><span>Products ({selectedProducts.length})</span><span>₹{selectedProducts.reduce((s, p) => s + (p.price || 0), 0)}</span></div>}
                    {selectedPackages.length > 0 && <div className="flex justify-between py-2 border-b"><span>Packages ({selectedPackages.length})</span><span>₹{selectedPackages.reduce((s, p) => s + (p.price || 0), 0)}</span></div>}
                    {couponApplied && <div className="flex justify-between py-2 border-b text-green-600"><span>Coupon Discount</span><span>-₹{couponDiscount}</span></div>}
                    <div className="flex justify-between py-2 pt-3"><span className="text-lg font-bold">Total Amount</span><span className="text-2xl font-bold text-blue-600">₹{calculateTotalAmount()}</span></div>
                  </div>

                  <div className="flex justify-between gap-4">
                    <button type="button" onClick={prevStep} className="px-6 py-3 bg-gray-100 rounded-xl hover:bg-gray-200 flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back</button>
                    <button type="submit" disabled={isLoading} className={`px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl flex items-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-lg'}`}>
                      {isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</> : <><CreditCard className="w-4 h-4" /> Pay & Register</>}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {step === 1 && (
              <div className="flex justify-end mt-8">
                <button onClick={nextStep} className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2">
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">Already have an account? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Login here</Link></p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;