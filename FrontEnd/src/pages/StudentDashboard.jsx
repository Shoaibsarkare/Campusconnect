import React, { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  Calendar,
  Droplet,
  MapPin,
  Edit2,
  Download,
  LogOut,
  QrCode,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// Standard UI components to keep files clean and reusable
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-md ${className}`}></div>
);

const IconButton = ({ icon: Icon, text, onClick, variant = "primary", className = "" }) => {
  const baseStyle =
    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-300 ease-in-out active:scale-95";
  
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md",
    secondary: "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      <Icon className="w-4 h-4" />
      <span>{text}</span>
    </button>
  );
};

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors duration-200">
    <div className="flex-shrink-0 p-2 bg-blue-50 text-blue-600 rounded-lg">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-gray-900 font-medium mt-0.5">{value}</p>
    </div>
  </div>
);

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);

  // Simulate fetching data
  useEffect(() => {
    const timer = setTimeout(() => {
      setStudent({
        name: "Alex Johnson",
        id: "CS2024-8921",
        course: "Computer Science & Engineering",
        year: "3rd Year",
        semester: "6th Semester",
        email: "alex.j@university.edu",
        phone: "+1 (555) 123-4567",
        dob: "Aug 15, 2002",
        bloodGroup: "O+",
        address: "Block A, Campus Residency, University Road",
      });
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const getInitials = (name) => {
    return name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 font-sans">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex gap-6 items-center">
                  <Skeleton className="h-24 w-24 rounded-full" />
                  <div className="space-y-3">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-64">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex gap-4 p-4">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <Skeleton className="w-full h-80 rounded-2xl" />
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
              Student Dashboard
            </h1>
            <p className="text-gray-500 mt-1">Manage your profile and digital ID</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          
          {/* Main Info Column */}
          <div className="lg:col-span-8 flex flex-col gap-6 lg:gap-8">
            
            {/* Top Profile Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 relative overflow-hidden group">
              {/* Decorative background blob */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 transition-opacity group-hover:opacity-70"></div>
              
              <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 text-white flex items-center justify-center text-3xl font-bold shadow-lg shadow-blue-200 border-4 border-white">
                    {getInitials(student?.name)}
                  </div>
                  <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
                </div>
                
                <div className="text-center sm:text-left mt-2 flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">{student?.name}</h2>
                  <p className="text-blue-600 font-medium bg-blue-50 inline-block px-3 py-1 rounded-full text-sm mb-4">
                    {student?.id}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-600">
                      <BookOpen className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{student?.course}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-600">
                      <GraduationCap className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{student?.year} ({student?.semester})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Details Grid Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                <DetailRow icon={Mail} label="Email Address" value={student?.email} />
                <DetailRow icon={Phone} label="Phone Number" value={student?.phone} />
                <DetailRow icon={Calendar} label="Date of Birth" value={student?.dob} />
                <DetailRow icon={Droplet} label="Blood Group" value={student?.bloodGroup} />
                <DetailRow icon={MapPin} label="Residential Address" value={student?.address} />
              </div>
            </div>

          </div>

          {/* Sidebar / Right Column */}
          <div className="lg:col-span-4 flex flex-col gap-6 lg:gap-8">
            
            {/* Digital ID Card Preview */}
            <div className="bg-gradient-to-br from-blue-900 to-blue-700 rounded-3xl p-1 shadow-xl shadow-blue-900/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -mr-20 -mt-20"></div>
              
              <div className="bg-white/10 backdrop-blur-md rounded-[22px] p-6 h-full border border-white/20 text-white relative z-10 flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h4 className="font-bold text-lg tracking-wide uppercase opacity-90">Campus Connect</h4>
                    <p className="text-xs text-blue-200 tracking-wider">STUDENT ID CARD</p>
                  </div>
                  <div className="p-2 bg-white/20 rounded-lg">
                    <QrCode className="w-8 h-8 opacity-90" />
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-4">
                  <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold border border-white/30 mb-4">
                    {getInitials(student?.name)}
                  </div>
                  <h3 className="text-xl font-bold mb-1">{student?.name}</h3>
                  <p className="text-blue-200 text-sm font-medium tracking-wide">{student?.id}</p>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/20 flex justify-between items-center text-xs text-blue-100">
                  <span>Authorized Valid</span>
                  <span>{student?.year}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="flex flex-col gap-3">
                <IconButton 
                  icon={Edit2} 
                  text="Edit Profile" 
                  variant="secondary"
                  onClick={() => console.log('Edit profile clicked')}
                />
                <IconButton 
                  icon={Download} 
                  text="Download E-ID Card" 
                  variant="primary"
                  onClick={() => console.log('Download ID clicked')}
                />
                <IconButton 
                  icon={LogOut} 
                  text="Logout" 
                  variant="danger"
                  className="mt-4"
                  onClick={() => navigate('/student/login')}
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
