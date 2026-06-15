import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { ShieldCheck, User, Mail, Lock, Sparkles } from 'lucide-react';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });

  // Optional student profile details
  const [studentDetails, setStudentDetails] = useState({
    age: 18,
    gender: 'unspecified',
    budgetMin: 0,
    budgetMax: 50000,
    cleanHabit: 5,
    sleepSchedule: 'flexible',
    sleepLightSensitive: false,
    guestFrequency: 'never',
    smoking: false,
    drinking: false,
    foodPreference: 'any',
    bio: '',
    programOfStudy: 'General',
    university: 'General'
  });

  const [step, setStep] = useState(1); // 1 = Basic Info, 2 = Co-living preferences (only for student)

  const handleBasicSubmit = (e) => {
    e.preventDefault();
    if (formData.role === 'student') {
      setStep(2);
    } else {
      handleRegisterFinal();
    }
  };

  const handleRegisterFinal = async (e) => {
    if (e) e.preventDefault();
    try {
      const payload = {
        ...formData,
        studentDetails: formData.role === 'student' ? studentDetails : undefined
      };
      await register(payload);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed';
      toast.error(errorMsg);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob delay-2000"></div>

      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm relative z-10">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500">
            Or{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              login to your existing account
            </Link>
          </p>
        </div>

        {step === 1 ? (
          /* Step 1: Basic Info Form */
          <form className="mt-8 space-y-6" onSubmit={handleBasicSubmit}>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    required
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="student@university.edu"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    required
                    minLength="6"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Join StaySphere As</label>
                <select
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="student">Student (Looking for Hostels/Roommates)</option>
                  <option value="agent">Hostel Owner / Managing Agent</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm"
            >
              {formData.role === 'student' ? 'Next: Lifestyle Preferences' : 'Complete Registration'}
            </button>
          </form>
        ) : (
          /* Step 2: Co-living Preferences Form (only for student role) */
          <form className="mt-8 space-y-6" onSubmit={handleRegisterFinal}>
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              <div className="flex items-center gap-1 text-indigo-600 font-semibold mb-2">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs">Co-living Compatibility Questions</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Age</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none"
                    value={studentDetails.age}
                    onChange={e => setStudentDetails({ ...studentDetails, age: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Gender</label>
                  <select
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    value={studentDetails.gender}
                    onChange={e => setStudentDetails({ ...studentDetails, gender: e.target.value })}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">University Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    placeholder="e.g. DU, IIT"
                    value={studentDetails.university}
                    onChange={e => setStudentDetails({ ...studentDetails, university: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Course of Study</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    placeholder="e.g. BTech CSE"
                    value={studentDetails.programOfStudy}
                    onChange={e => setStudentDetails({ ...studentDetails, programOfStudy: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Cleanliness (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    value={studentDetails.cleanHabit}
                    onChange={e => setStudentDetails({ ...studentDetails, cleanHabit: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Sleep Schedule</label>
                  <select
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    value={studentDetails.sleepSchedule}
                    onChange={e => setStudentDetails({ ...studentDetails, sleepSchedule: e.target.value })}
                  >
                    <option value="early">Early Bird (Morning)</option>
                    <option value="night">Night Owl (Late Night)</option>
                    <option value="flexible">Flexible / Mixed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Guests Frequency</label>
                  <select
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    value={studentDetails.guestFrequency}
                    onChange={e => setStudentDetails({ ...studentDetails, guestFrequency: e.target.value })}
                  >
                    <option value="never">Never</option>
                    <option value="rarely">Rarely</option>
                    <option value="frequently">Frequently</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Food Preference</label>
                  <select
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    value={studentDetails.foodPreference}
                    onChange={e => setStudentDetails({ ...studentDetails, foodPreference: e.target.value })}
                  >
                    <option value="any">Any / No preferences</option>
                    <option value="vegetarian">Pure Vegetarian</option>
                    <option value="non-vegetarian">Non Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-1.5 text-[10px] text-slate-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentDetails.sleepLightSensitive}
                    onChange={e => setStudentDetails({ ...studentDetails, sleepLightSensitive: e.target.checked })}
                  />
                  Light Sensitive Sleep
                </label>
                <label className="flex items-center gap-1.5 text-[10px] text-slate-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentDetails.smoking}
                    onChange={e => setStudentDetails({ ...studentDetails, smoking: e.target.checked })}
                  />
                  Smoking Habit
                </label>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Brief Bio</label>
                <textarea
                  placeholder="Share details about your hobbies and study schedules..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none min-h-[60px]"
                  value={studentDetails.bio}
                  onChange={e => setStudentDetails({ ...studentDetails, bio: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm"
              >
                Complete Registration
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;
