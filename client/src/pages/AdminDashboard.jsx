import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, ClipboardList, Map, FileText, Settings, Plus, 
  ArrowRight, TrendingUp, Calendar, Filter, UserCheck, UserX, Loader2, 
  X, Trash2, Edit2, Eye, IndianRupee, Navigation, Locate, MapPin, Mail, Phone, Clock, Leaf,
  PieChart, BarChart3, Activity, Download, ChevronRight, CheckCircle2,
  LogIn, LogOut, MapPinOff, ShieldCheck, Globe, Search
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/Navbar';
import api from '../api';
import { useSearch } from '../context/SearchContext';
import toast from 'react-hot-toast';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LiveTracking = () => {
  const [engineers, setEngineers] = useState([]);
  const [selectedEng, setSelectedEng] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India center
  const [zoom, setZoom] = useState(13);

  const fetchEngineers = async () => {
    try {
      console.log('[TRACKING] Fetching engineers...');
      const { data } = await api.get('/employees/engineers');
      
      // Filter only those who have at least some location data
      const activeEngineers = data.filter(e => 
        e.lastLocation && 
        typeof e.lastLocation.lat === 'number' && 
        typeof e.lastLocation.lng === 'number'
      );
      
      setEngineers(activeEngineers);
      
      if (!selectedEng && activeEngineers.filter(e => e.isOnline).length > 0) {
        const first = activeEngineers.find(e => e.isOnline);
        setMapCenter([first.lastLocation.lat, first.lastLocation.lng]);
        setZoom(13);
      }
    } catch (err) {
      console.error('[TRACKING] Error fetching locations:', err);
    }
  };

  useEffect(() => {
    fetchEngineers();
    const interval = setInterval(fetchEngineers, 5000); // Admin also refreshes every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const RecenterMap = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
      if (center) {
        map.setView(center, zoom || 13);
      }
    }, [center, zoom, map]);
    return null;
  };

  const isRecentlyActive = (updatedAt) => {
    if (!updatedAt) return false;
    const diff = Date.now() - new Date(updatedAt).getTime();
    return diff < 300000; // 5 minutes
  };

  const focusEngineer = (eng) => {
    setSelectedEng(eng);
    setMapCenter([eng.lastLocation.lat, eng.lastLocation.lng]);
    setZoom(15);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden bg-slate-50">
      <div className="w-full lg:w-96 bg-white border-r border-slate-200 flex flex-col h-2/5 lg:h-full shadow-xl z-10">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Locate className="h-5 w-5 text-evergreen-600" />
              Live Tracking
            </h2>
            <button 
              onClick={fetchEngineers}
              className="p-2 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200 text-slate-400 hover:text-evergreen-600"
            >
              <Navigation className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${engineers.filter(e => e.isOnline).length > 0 ? 'bg-evergreen-500 animate-pulse' : 'bg-slate-300'}`}></span>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{engineers.filter(e => e.isOnline).length} Engineers Online</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 bg-slate-50/30">
          {engineers.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="bg-white h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                <Navigation className="h-10 w-10 text-slate-200" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">No Active Signal</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Engineers need to be logged in with GPS enabled on their mobile devices.</p>
            </div>
          ) : (
            engineers.map(eng => (
              <button
                key={eng._id}
                onClick={() => focusEngineer(eng)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${
                  selectedEng?._id === eng._id 
                    ? 'border-evergreen-500 bg-white shadow-lg ring-1 ring-evergreen-500/10' 
                    : 'border-white bg-white hover:border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold border transition-colors ${
                    eng.isOnline 
                      ? isRecentlyActive(eng.lastLocation?.updatedAt)
                        ? 'bg-evergreen-50 text-evergreen-600 border-evergreen-100 shadow-sm shadow-evergreen-100'
                        : 'bg-orange-50 text-orange-600 border-orange-100'
                      : 'bg-slate-50 text-slate-400 border-slate-100'
                  }`}>
                    {eng.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{eng.name}</p>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        eng.isOnline 
                          ? isRecentlyActive(eng.lastLocation?.updatedAt) ? 'bg-evergreen-500 animate-pulse' : 'bg-orange-400'
                          : 'bg-slate-300'
                      }`}></span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-500 truncate">
                      {eng.isOnline 
                        ? isRecentlyActive(eng.lastLocation?.updatedAt) ? 'Active Now' : 'Online (Last seen 5m+)'
                        : 'Offline / Not Checked-in'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                  <span className="bg-slate-50 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-100 font-bold">
                    {eng.employeeId}
                  </span>
                  <span className="flex items-center gap-1.5 font-bold">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {new Date(eng.lastLocation.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 relative bg-slate-200">
        <MapContainer 
          center={mapCenter} 
          zoom={zoom} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
          className="z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <RecenterMap center={mapCenter} zoom={zoom} />
          
          {engineers.map(eng => (
            <Marker 
              key={eng._id} 
              position={[eng.lastLocation.lat, eng.lastLocation.lng]}
              icon={L.icon({
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                className: eng.isOnline 
                  ? isRecentlyActive(eng.lastLocation?.updatedAt) ? 'hue-rotate-[90deg]' : 'hue-rotate-[20deg]' 
                  : 'grayscale'
              })}
              eventHandlers={{
                click: () => focusEngineer(eng),
              }}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[180px]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-8 w-8 bg-evergreen-600 text-white rounded-lg flex items-center justify-center font-bold text-xs">
                      {eng.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm leading-none mb-1 truncate">{eng.name}</p>
                      <p className="text-[9px] text-slate-500 truncate">{eng.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-slate-600">
                      <UserCheck className="h-3 w-3 text-evergreen-500" />
                      <span className="text-[10px] font-bold">ID: {eng.employeeId}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span className="text-[10px] font-bold">{eng.phone || 'No Mobile'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <a 
                      href={`tel:${eng.phone}`}
                      className={`flex items-center justify-center gap-1 bg-evergreen-600 text-white py-2 rounded-xl text-[9px] font-black uppercase hover:bg-evergreen-700 transition-all ${!eng.phone && 'opacity-50 pointer-events-none'}`}
                    >
                      <Phone className="h-3 w-3" /> Call
                    </a>
                    <a 
                      href={`mailto:${eng.email}`}
                      className="flex items-center justify-center gap-1 bg-slate-900 text-white py-2 rounded-xl text-[9px] font-black uppercase hover:bg-slate-800 transition-all"
                    >
                      <Mail className="h-3 w-3" /> Email
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="absolute top-6 right-6 z-[1000] space-y-2">
          <div className="bg-white p-2 rounded-xl shadow-xl border border-slate-100 flex flex-col gap-2">
            <button 
              onClick={() => {
                setMapCenter([20.5937, 78.9629]);
                setZoom(5);
                setSelectedEng(null);
              }}
              className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-600" 
            >
              <Locate className="h-5 w-5" />
            </button>
          </div>
        </div>

        {selectedEng && (
          <div className="absolute bottom-8 left-8 right-8 lg:left-auto lg:w-96 z-[1000] animate-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 bg-evergreen-600 text-white rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg shadow-evergreen-100">
                  {selectedEng.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{selectedEng.name}</h3>
                  <p className="text-xs font-bold text-evergreen-600 tracking-widest uppercase">Engineer ID: {selectedEng.employeeId}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedEng(null)}
                className="p-2 text-slate-300 hover:text-slate-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminOverview = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, engineers: 0, earnings: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loadingExport, setLoadingExport] = useState(false);
  const { searchQuery } = useSearch();

  const exportTodayAttendance = async () => {
    try {
      setLoadingExport(true);
      const today = new Date().toISOString().split('T')[0];
      const { data } = await api.get(`/attendance/admin/date/${today}`);
      
      if (data.length === 0) {
        toast.error('No attendance logs for today.');
        return;
      }

      const headers = ['Engineer Name', 'Employee ID', 'Check-in', 'Check-out', 'Status'];
      const rows = data.map(log => [
        log.user?.name || 'N/A',
        log.user?.employeeId || 'N/A',
        log.checkIn ? new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
        log.checkOut ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
        log.status || 'N/A'
      ]);
      
      let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n"
        + rows.map(r => r.join(",")).join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Attendance_Today_${today}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Attendance exported!');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setLoadingExport(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: tasks } = await api.get('/tasks');
        const { data: engData } = await api.get('/employees/engineers');
        
        const totalEarnings = tasks.reduce((sum, t) => sum + (t.jobSheet?.totalCost || 0), 0);

        setStats({
          total: tasks.length,
          pending: tasks.filter(t => t.status !== 'completed').length,
          completed: tasks.filter(t => t.status === 'completed').length,
          engineers: engData.length,
          earnings: totalEarnings
        });
        setRecentTasks(tasks.slice(0, 5));
        setEngineers(engData.slice(0, 4));
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { title: 'Total Tasks', value: stats.total, icon: ClipboardList, color: 'blue' },
    { title: 'Pending Calls', value: stats.pending, icon: Calendar, color: 'orange' },
    { title: 'Successful Repairs', value: stats.completed, icon: TrendingUp, color: 'evergreen' },
    { title: 'Total Revenue', value: `₹${stats.earnings.toLocaleString()}`, icon: IndianRupee, color: 'purple' },
  ];

  const filteredTasks = recentTasks.filter(t => {
    const query = searchQuery.toLowerCase();
    return (t.title?.toLowerCase() || '').includes(query) || 
           (t.customerName?.toLowerCase() || '').includes(query);
  });
  
  const filteredEngineers = engineers.filter(eng => {
    const query = searchQuery.toLowerCase();
    return (eng.name?.toLowerCase() || '').includes(query) ||
           (eng.employeeId?.toLowerCase() || '').includes(query);
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-sm md:text-base text-slate-500 mt-1">Welcome back to Evergreen EMS Control Panel.</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <button 
            onClick={exportTodayAttendance}
            disabled={loadingExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
          >
            {loadingExport ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} 
            Export Today's Attendance
          </button>
          <Link to="/admin/tasks" className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-evergreen-600 px-4 py-2.5 rounded-xl text-sm font-bold text-white hover:bg-evergreen-700 transition-all shadow-lg shadow-evergreen-100">
            <Plus className="h-4 w-4" /> New Assignment
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${
              card.color === 'evergreen' ? 'bg-evergreen-100 text-evergreen-600' :
              card.color === 'blue' ? 'bg-blue-100 text-blue-600' :
              card.color === 'orange' ? 'bg-orange-100 text-orange-600' :
              'bg-purple-100 text-purple-600'
            }`}>
              <card.icon className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{card.title}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-3xl font-bold text-slate-900">{card.value}</h3>
              <span className="text-evergreen-600 text-xs font-bold flex items-center">+12%</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Recent Assignments</h2>
            <Link to="/admin/tasks" className="text-evergreen-600 text-sm font-bold hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {filteredTasks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <tbody className="divide-y divide-slate-50">
                  {filteredTasks.map((task) => (
                    <tr key={task._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 group/loc">
                          <div className="flex-1">
                            <p className="text-sm font-bold text-slate-900">{task.title}</p>
                            <p className="text-xs text-slate-500">{task.customerName}</p>
                          </div>
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customerAddress)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-evergreen-600 hover:bg-evergreen-50 transition-all opacity-0 group-hover/loc:opacity-100"
                            title="View on Map"
                          >
                            <MapPin className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          task.status === 'completed' ? 'bg-evergreen-100 text-evergreen-600' :
                          task.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-xs font-medium text-slate-400">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="bg-slate-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="h-10 w-10 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">No recent assignments matching search.</p>
              <Link to="/admin/tasks" className="mt-4 text-evergreen-600 font-bold text-sm inline-block">Create your first task</Link>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Field Team</h2>
          <div className="space-y-4">
            {filteredEngineers.map(eng => (
              <div key={eng._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-xs font-bold text-slate-600 border border-slate-200">
                    {eng.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{eng.name}</p>
                    <p className="text-[10px] text-slate-500">ID: {eng.employeeId}</p>
                  </div>
                </div>
                <div className={`h-2 w-2 rounded-full ${eng.lastLocation?.lat ? 'bg-evergreen-500 animate-pulse' : 'bg-slate-300'}`}></div>
              </div>
            ))}
            {filteredEngineers.length === 0 && <p className="text-center text-xs text-slate-400 italic">No engineers found matching search.</p>}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Link to="/admin/engineers" className="text-center py-3 bg-slate-100 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-200 transition-all">
                Manage Team
              </Link>
              <Link to="/admin/tracking" className="text-center py-3 bg-evergreen-50 rounded-xl text-evergreen-700 font-bold text-xs hover:bg-evergreen-100 transition-all flex items-center justify-center gap-1">
                <Locate className="h-3 w-3" /> Live GPS
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ManageEngineers = () => {
  const [engineers, setEngineers] = useState([]);
  const [pending, setPending] = useState([]);
  const [isApproving, setIsApproving] = useState(null);
  const [empIdInputs, setEmpIdInputs] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [engineerTasks, setEngineerTasks] = useState([]);
  const [modalMode, setModalMode] = useState('add');
  const [selectedEngineer, setSelectedEngineer] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', employeeId: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { searchQuery } = useSearch();

  const fetchData = async () => {
    try {
      const { data: engData } = await api.get('/employees/engineers');
      const { data: pendData } = await api.get('/employees/pending-approvals');
      setEngineers(engData);
      setPending(pendData.filter(u => u.role === 'engineer'));
    } catch (err) {
      console.error('Failed to fetch engineers', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredEngineers = engineers.filter(eng => {
    const query = searchQuery.toLowerCase();
    return (eng.name?.toLowerCase() || '').includes(query) ||
           (eng.employeeId?.toLowerCase() || '').includes(query) ||
           (eng.email?.toLowerCase() || '').includes(query) ||
           (eng.phone?.toLowerCase() || '').includes(query);
  });

  const openHistoryModal = async (eng) => {
    setSelectedEngineer(eng);
    try {
      const { data: allTasks } = await api.get('/tasks');
      const engTasks = allTasks.filter(t => t.assignedTo?._id === eng._id && t.status === 'completed');
      setEngineerTasks(engTasks);
      setShowHistoryModal(true);
    } catch (err) {
      console.error('Failed to fetch engineer tasks', err);
    }
  };

  const handleApprove = async (id) => {
    const empId = empIdInputs[id];
    if (!empId) return toast.error('Please enter Employee ID');
    setIsApproving(id);
    try {
      await api.patch(`/employees/approve/${id}`, { employeeId: empId });
      toast.success('Engineer approved successfully!');
      setEmpIdInputs(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally {
      setIsApproving(null);
    }
  };

  const handleInputChange = (id, value) => {
    setEmpIdInputs(prev => ({ ...prev, [id]: value }));
  };

  const openAddModal = () => {
    setModalMode('add');
    setSelectedEngineer(null);
    setFormData({ name: '', email: '', phone: '', employeeId: '', password: '' });
    setShowModal(true);
  };

  const openEditModal = (eng) => {
    setModalMode('edit');
    setSelectedEngineer(eng);
    setFormData({
      name: eng.name,
      email: eng.email,
      phone: eng.phone || '',
      employeeId: eng.employeeId,
      password: ''
    });
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (modalMode === 'add') {
        await api.post('/employees', formData);
        toast.success('Engineer added successfully!');
      } else {
        const { password, ...updateData } = formData;
        await api.patch(`/employees/${selectedEngineer._id}`, updateData);
        toast.success('Engineer updated successfully!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/employees/${id}`);
      toast.success('Engineer deleted successfully!');
      fetchData();
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {pending.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
            <UserCheck className="h-6 w-6 text-orange-500" />
            Pending Approvals
            <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-lg text-sm">{pending.length}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pending.map(user => (
              <div key={user._id} className="bg-white p-6 rounded-2xl shadow-sm border-2 border-orange-100 flex flex-col justify-between transition-all hover:shadow-md">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-orange-500 bg-orange-50 px-2 py-1 rounded">New Request</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">{user.name}</h3>
                  <p className="text-sm text-slate-500 mb-1">{user.email}</p>
                  <p className="text-sm text-slate-500">{user.phone}</p>
                </div>
                
                <div className="mt-6 pt-6 border-t border-slate-50 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Assign Employee ID</label>
                    <input 
                      type="text" 
                      placeholder="e.g. EVG-2026-001"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-evergreen-500 outline-none text-sm transition-all"
                      value={empIdInputs[user._id] || ''}
                      onChange={(e) => handleInputChange(user._id, e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={() => handleApprove(user._id)}
                    disabled={isApproving === user._id}
                    className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                  >
                    {isApproving === user._id ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve & Assign ID'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Manage Engineers</h1>
        </div>
        <button onClick={openAddModal} className="w-full sm:w-auto bg-evergreen-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-evergreen-700 transition-all shadow-lg active:scale-95">
          <Plus className="h-5 w-5" /> Add Engineer
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Engineer</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEngineers.map((eng) => (
                <tr key={eng._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold border border-slate-200">
                        {eng.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{eng.name}</p>
                        <p className="text-[10px] font-black text-evergreen-600 bg-evergreen-50 px-2 py-0.5 rounded mt-1 inline-block">ID: {eng.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm text-slate-700 font-medium">{eng.email}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{eng.phone}</p>
                  </td>
                  <td className="px-6 py-5 text-right whitespace-nowrap">
                    <button onClick={() => openHistoryModal(eng)} className="text-slate-400 hover:text-blue-600 p-2 transition-colors" title="View History"><ClipboardList className="h-4 w-4" /></button>
                    <button onClick={() => openEditModal(eng)} className="text-slate-400 hover:text-evergreen-600 p-2 transition-colors" title="Edit Profile"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(eng._id)} className="text-slate-400 hover:text-red-600 p-2 transition-colors" title="Delete Engineer"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900">{modalMode === 'add' ? 'Add New Engineer' : 'Edit Engineer'}</h3>
              <button onClick={() => setShowModal(false)}><X className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleModalSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Employee ID</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm" value={formData.employeeId} onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                <input type="email" required className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              {modalMode === 'add' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                  <input type="password" required className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                </div>
              )}
              <button type="submit" disabled={isSubmitting} className="w-full bg-evergreen-600 text-white py-3 rounded-xl font-bold">{isSubmitting ? <Loader2 className="animate-spin h-5 w-5 mx-auto" /> : 'Save Engineer'}</button>
            </form>
          </div>
        </div>
      )}

      {showHistoryModal && selectedEngineer && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900">{selectedEngineer.name}'s History</h3>
              <button onClick={() => setShowHistoryModal(false)}><X className="h-6 w-6" /></button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
              {engineerTasks.map(task => (
                <div key={task._id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between">
                    <h4 className="font-bold">{task.title}</h4>
                    <span className="text-xs font-bold text-evergreen-600 uppercase">{new Date(task.jobSheet?.completionDate).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 italic">"{task.jobSheet?.workDone}"</p>
                  <p className="text-xs font-black text-evergreen-700 mt-2 uppercase">Revenue: ₹{task.jobSheet?.totalCost}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ManageTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const { searchQuery } = useSearch();

  const [formData, setFormData] = useState({ 
    title: '', description: '', customerName: '', customerPhone: '', 
    customerAddress: '', type: 'complaint', assignedTo: '',
    lat: 20.5937, lng: 78.9629 
  });

  const handleAddressChange = async (address) => {
    setFormData(prev => ({ ...prev, customerAddress: address }));
    
    // Extract pincode using regex (6 digits)
    const pincodeMatch = address.match(/\b\d{6}\b/);
    if (pincodeMatch) {
      const pincode = pincodeMatch[0];
      setIsGeocoding(true);
      try {
        // Use OpenStreetMap Nominatim API for free geocoding
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&postalcode=${pincode}&country=India&limit=1`);
        const data = await response.json();
        
        if (data && data.length > 0) {
          setFormData(prev => ({
            ...prev,
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon)
          }));
          toast.success(`Coordinates updated for pincode ${pincode}`, { id: 'geocoding' });
        }
      } catch (err) {
        console.error('Geocoding error:', err);
      } finally {
        setIsGeocoding(false);
      }
    }
  };

  const fetchData = async () => {
    try {
      const { data: tasksData } = await api.get('/tasks');
      const { data: engData } = await api.get('/employees/engineers');
      setTasks(tasksData);
      setEngineers(engData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setFormData({ 
      title: '', description: '', customerName: '', customerPhone: '', 
      customerAddress: '', type: 'complaint', assignedTo: '',
      lat: 20.5937, lng: 78.9629 
    });
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setModalMode('edit');
    setSelectedTask(task);
    setFormData({ 
      title: task.title, 
      description: task.description || '', 
      customerName: task.customerName, 
      customerPhone: task.customerPhone || '', 
      customerAddress: task.customerAddress || '', 
      type: task.type, 
      assignedTo: task.assignedTo?._id || '',
      lat: task.location?.lat || 20.5937,
      lng: task.location?.lng || 78.9629
    });
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Create a clean payload
      const { lat, lng, ...baseData } = formData;
      
      // Ensure lat/lng are valid numbers or default to office location
      const latitude = parseFloat(lat) || 20.5937;
      const longitude = parseFloat(lng) || 78.9629;

      const payload = {
        ...baseData,
        location: { lat: latitude, lng: longitude }
      };

      // Handle assignedTo properly (convert empty string to null)
      if (!payload.assignedTo || payload.assignedTo === '') {
        payload.assignedTo = null;
      }

      if (modalMode === 'add') {
        await api.post('/tasks', payload);
        toast.success('Task created successfully!');
      } else {
        await api.patch(`/tasks/${selectedTask._id}`, payload);
        toast.success('Task updated successfully!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error('Task Submission Error:', err);
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTasks = tasks.filter(t => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      (t.title?.toLowerCase() || '').includes(query) ||
      (t.customerName?.toLowerCase() || '').includes(query) ||
      (t.customerAddress?.toLowerCase() || '').includes(query);
    
    if (!matchesSearch) return false;
    return filter === 'all' || t.status === filter;
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div className="w-full md:w-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tasks & Calls</h1>
          <div className="flex flex-wrap gap-1 mt-4 bg-slate-100 p-1 rounded-xl w-full sm:w-fit">
            {['all', 'pending', 'assigned', 'completed'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-[10px] md:text-xs font-bold capitalize transition-all ${
                  filter === s ? 'bg-white text-evergreen-700 shadow-sm' : 'text-slate-500 hover:bg-white/50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <button onClick={openAddModal} className="w-full md:w-auto bg-evergreen-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"><Plus className="h-5 w-5" /> New Task</button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Task Details</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned To</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 group/loc">
                      <div className="flex-1">
                        <p className="font-bold text-slate-900">{task.title}</p>
                        <p className="text-sm text-slate-500">{task.customerName}</p>
                      </div>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customerAddress)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-evergreen-600 hover:bg-evergreen-50 transition-all opacity-0 group-hover/loc:opacity-100"
                        title="View Address on Map"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {task.assignedTo ? (
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-evergreen-50 text-evergreen-600 flex items-center justify-center text-[10px] font-bold border border-evergreen-100">
                          {task.assignedTo.name?.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-slate-700">{task.assignedTo.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Not Assigned</span>
                    )}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      task.status === 'completed' ? 'bg-evergreen-100 text-evergreen-600' : 
                      task.status === 'assigned' ? 'bg-blue-100 text-blue-600' :
                      task.status === 'in-progress' ? 'bg-purple-100 text-purple-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right whitespace-nowrap">
                    {task.status === 'completed' && <button onClick={() => { setSelectedTask(task); setShowDetailsModal(true); }} className="p-2 text-evergreen-600" title="View Details"><Eye className="h-4 w-4" /></button>}
                    <button onClick={() => openEditModal(task)} className="p-2 text-slate-400 hover:text-evergreen-600 transition-colors" title="Reassign Engineer"><Edit2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900">Task Details</h3>
              <button onClick={() => setShowModal(false)}><X className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleModalSubmit} className="p-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" required placeholder="Task Title" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                <select className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none bg-white" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                  <option value="complaint">Complaint</option>
                  <option value="amc">AMC Service</option>
                  <option value="repair">Repair</option>
                  <option value="installation">Installation</option>
                </select>
              </div>
              <textarea placeholder="Description" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" required placeholder="Customer Name" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} />
                <input type="text" required placeholder="Customer Phone" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.customerPhone} onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })} />
              </div>
              
              <div className="relative">
                <input 
                  type="text" 
                  required 
                  placeholder="Customer Address (Include Pincode for Auto-GPS)" 
                  className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${isGeocoding ? 'border-evergreen-500 ring-2 ring-evergreen-100' : 'border-slate-200'}`}
                  value={formData.customerAddress} 
                  onChange={(e) => handleAddressChange(e.target.value)} 
                />
                {isGeocoding && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 className="h-4 w-4 animate-spin text-evergreen-600" />
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Latitude</label>
                  <input type="number" step="any" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Longitude</label>
                  <input type="number" step="any" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none" value={formData.lng} onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Assign Engineer (Optional)</label>
                <select className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none bg-white" value={formData.assignedTo} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}>
                  <option value="">Unassigned / Select Engineer</option>
                  {engineers.map(eng => <option key={eng._id} value={eng._id}>{eng.name} ({eng.employeeId})</option>)}
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full bg-evergreen-600 text-white py-4 rounded-2xl font-black">{isSubmitting ? <Loader2 className="animate-spin h-6 w-6 mx-auto" /> : 'Save Task'}</button>
            </form>
          </div>
        </div>
      )}

      {showDetailsModal && selectedTask && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900">Job Sheet Details</h3>
              <button onClick={() => setShowDetailsModal(false)}><X className="h-6 w-6" /></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Work Performed</label>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">{selectedTask.jobSheet?.workDone || 'No details.'}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Spare Parts & Costs</label>
                <div className="space-y-3">
                  {selectedTask.jobSheet?.spareParts?.map((p, i) => (
                    <div key={i} className="flex justify-between items-center gap-4 bg-white p-3 rounded-xl border border-slate-100">
                      <span className="text-sm font-medium flex-1">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 text-xs">₹</span>
                        <input 
                          type="number" 
                          className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-evergreen-500"
                          value={p.cost || 0}
                          onChange={async (e) => {
                            const newCost = parseFloat(e.target.value) || 0;
                            const updatedParts = [...selectedTask.jobSheet.spareParts];
                            updatedParts[i].cost = newCost;
                            const newTotal = updatedParts.reduce((sum, part) => sum + (part.cost || 0), 0);
                            
                            try {
                              await api.patch(`/tasks/${selectedTask._id}`, {
                                jobSheet: {
                                  ...selectedTask.jobSheet,
                                  spareParts: updatedParts,
                                  totalCost: newTotal
                                }
                              });
                              // Refresh task data
                              const { data } = await api.get('/tasks');
                              setTasks(data);
                              setSelectedTask(data.find(t => t._id === selectedTask._id));
                            } catch (err) {
                              console.error('Update cost failed', err);
                            }
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center font-black text-xl pt-4 border-t border-slate-100 text-evergreen-700">
                    <span>Total Revenue</span>
                    <span>₹{selectedTask.jobSheet?.totalCost || 0}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button onClick={() => setShowDetailsModal(false)} className="btn-primary px-8">Close Details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AttendanceAdmin = () => {
  const [logs, setLogs] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [editForm, setEditForm] = useState({ checkIn: '', checkOut: '', status: '' });

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/attendance/admin/date/${date}`);
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch attendance logs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (log) => {
    setEditingLog(log);
    setEditForm({
      checkIn: log.checkIn ? new Date(log.checkIn).toISOString().slice(0, 16) : '',
      checkOut: log.checkOut ? new Date(log.checkOut).toISOString().slice(0, 16) : '',
      status: log.status
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editingLog._id.startsWith('absent-')) {
        // Virtual record, use upsert
        await api.post('/attendance/admin/upsert', {
          userId: editingLog.user._id,
          date: date,
          ...editForm
        });
      } else {
        // Real record, use update
        await api.patch(`/attendance/admin/update/${editingLog._id}`, editForm);
      }
      toast.success('Attendance updated');
      setEditingLog(null);
      fetchLogs();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const exportAttendance = () => {
    if (loading) {
      toast.error('Please wait for logs to load...');
      return;
    }
    if (logs.length === 0) {
      toast.error('No attendance logs to export for this date.');
      return;
    }

    const headers = ['Engineer Name', 'Employee ID', 'Date', 'Check-in', 'Check-out', 'Distance (m)', 'Status'];
    const rows = logs.map(log => [
      `"${log.user?.name || 'N/A'}"`,
      `"${log.user?.employeeId || 'N/A'}"`,
      `"${new Date(log.date).toLocaleDateString()}"`,
      `"${log.checkIn ? new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}"`,
      `"${log.checkOut ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}"`,
      `"${log.distanceFromOffice || '0'}"`,
      `"${log.status || 'N/A'}"`
    ]);
    
    let csvContent = "\uFEFF" + headers.join(",") + "\n"
      + rows.map(r => r.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Attendance_Report_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Report downloaded!');
  };

  useEffect(() => {
    fetchLogs();
  }, [date]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Staff Attendance</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Monitor daily presence and geofence status.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <button 
            onClick={exportAttendance}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white px-5 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm border border-slate-100"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <div className="w-full md:w-auto bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-slate-400 ml-2" />
            <input 
              type="date" 
              className="flex-1 md:flex-none bg-transparent border-none outline-none text-sm font-bold text-slate-700 p-2"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Engineer</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Check-in</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Check-out</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Distance</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="px-8 py-20 text-center text-slate-400 italic"><Loader2 className="animate-spin h-8 w-8 mx-auto mb-2" /> Loading logs...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="6" className="px-8 py-20 text-center text-slate-400 italic font-medium">No attendance marked for this date.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 md:px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">
                          {log.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{log.user?.name}</p>
                          <p className="text-[10px] font-black text-evergreen-600 bg-evergreen-50 px-2 py-0.5 rounded mt-1 inline-block">ID: {log.user?.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-5 text-center font-black text-slate-700 whitespace-nowrap">
                      {log.checkIn ? new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </td>
                    <td className="px-6 md:px-8 py-5 text-center font-black text-slate-700 whitespace-nowrap">
                      {log.checkOut ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </td>
                    <td className="px-6 md:px-8 py-5 text-center whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${log.distanceFromOffice < 500 ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                        {log.distanceFromOffice || 0}m
                      </span>
                    </td>
                    <td className="px-6 md:px-8 py-5 text-center whitespace-nowrap">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                        log.status === 'present' ? 'bg-evergreen-100 text-evergreen-600 border-evergreen-200' :
                        log.status === 'late' ? 'bg-orange-100 text-orange-600 border-orange-200' :
                        'bg-red-100 text-red-600 border-red-200'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 md:px-8 py-5 text-right">
                      <button 
                        onClick={() => handleEditClick(log)}
                        className="p-2 text-slate-400 hover:text-evergreen-600 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-900">Edit Attendance</h2>
              <button onClick={() => setEditingLog(null)} className="p-2 hover:bg-white rounded-xl transition-all"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-8 space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Check-in Time</label>
                <input 
                  type="datetime-local"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={editForm.checkIn}
                  onChange={e => setEditForm({...editForm, checkIn: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Check-out Time</label>
                <input 
                  type="datetime-local"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={editForm.checkOut}
                  onChange={e => setEditForm({...editForm, checkOut: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={editForm.status}
                  onChange={e => setEditForm({...editForm, status: e.target.value})}
                >
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
              <div className="pt-4">
                <button 
                  type="submit"
                  className="w-full bg-evergreen-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-evergreen-100 hover:bg-evergreen-700 transition-all"
                >
                  UPDATE ATTENDANCE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const AMCAdmin = () => {
  const [amcs, setAmcs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [engineers, setEngineers] = useState([]);
  const [newAmc, setNewAmc] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    engineer: '',
    visitCount: 1,
    location: '',
    details: '',
    date: new Date().toISOString().split('T')[0]
  });

  const fetchAmcs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/amc');
      setAmcs(data);
    } catch (err) {
      toast.error('Failed to fetch AMCs');
    } finally {
      setLoading(false);
    }
  };

  const fetchEngineers = async () => {
    try {
      const { data } = await api.get('/employees/engineers');
      setEngineers(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAmcs();
    fetchEngineers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/amc', newAmc);
      toast.success('AMC added successfully!');
      setShowModal(false);
      fetchAmcs();
      setNewAmc({
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        engineer: '',
        visitCount: 1,
        location: '',
        details: '',
        date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      toast.error('Failed to add AMC');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this AMC?')) return;
    try {
      await api.delete(`/amc/${id}`);
      toast.success('AMC deleted');
      fetchAmcs();
    } catch (err) {
      toast.error('Failed to delete AMC');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">AMC Management</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Track annual maintenance contracts and engineer visits.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-evergreen-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-evergreen-700 transition-all shadow-lg shadow-evergreen-100"
        >
          <Plus className="h-5 w-5" /> Add New AMC
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Engineer</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Visits</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-6 md:px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="px-8 py-20 text-center text-slate-400 italic"><Loader2 className="animate-spin h-8 w-8 mx-auto mb-2" /> Loading...</td></tr>
              ) : amcs.length === 0 ? (
                <tr><td colSpan="6" className="px-8 py-20 text-center text-slate-400 italic font-medium">No AMC records found.</td></tr>
              ) : (
                amcs.map((amc) => (
                  <tr key={amc._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 md:px-8 py-5">
                      <p className="font-bold text-slate-900">{amc.customerName}</p>
                      <p className="text-[10px] text-slate-500 font-medium">{amc.customerPhone}</p>
                    </td>
                    <td className="px-6 md:px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {amc.engineer?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-700">{amc.engineer?.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold">ID: {amc.engineer?.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-5 text-center">
                      <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase">
                        {amc.visitCount} Visits
                      </span>
                    </td>
                    <td className="px-6 md:px-8 py-5">
                      <div className="group/amcloc flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-600 truncate max-w-[150px]">{amc.location}</p>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(amc.customerAddress)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-evergreen-600 hover:bg-evergreen-50 transition-all opacity-0 group-hover/amcloc:opacity-100"
                          title="View Address on Map"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-5">
                      <p className="text-sm font-bold text-slate-600">{new Date(amc.date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 md:px-8 py-5 text-right">
                      <button 
                        onClick={() => handleDelete(amc._id)}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 max-h-[95vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h2 className="text-xl font-black text-slate-900">Add AMC Record</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-xl transition-all"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto custom-scrollbar">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Name</label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.customerName}
                  onChange={e => setNewAmc({...newAmc, customerName: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone Number</label>
                <input 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.customerPhone}
                  onChange={e => setNewAmc({...newAmc, customerPhone: e.target.value})}
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Address</label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.customerAddress}
                  onChange={e => setNewAmc({...newAmc, customerAddress: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assign Engineer</label>
                <select 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.engineer}
                  onChange={e => setNewAmc({...newAmc, engineer: e.target.value})}
                >
                  <option value="">Select Engineer</option>
                  {engineers.map(eng => (
                    <option key={eng._id} value={eng._id}>{eng.name} ({eng.employeeId})</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visit Count</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.visitCount}
                  onChange={e => setNewAmc({...newAmc, visitCount: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location / Branch</label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.location}
                  onChange={e => setNewAmc({...newAmc, location: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</label>
                <input 
                  type="date"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm"
                  value={newAmc.date}
                  onChange={e => setNewAmc({...newAmc, date: e.target.value})}
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Additional Details</label>
                <textarea 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 outline-none font-bold text-sm h-24"
                  value={newAmc.details}
                  onChange={e => setNewAmc({...newAmc, details: e.target.value})}
                />
              </div>
              <div className="md:col-span-2 pt-4">
                <button 
                  type="submit"
                  className="w-full bg-evergreen-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-evergreen-100 hover:bg-evergreen-700 transition-all"
                >
                  SAVE AMC RECORD
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingsPage = () => {
  const [office, setOffice] = useState({ lat: 20.5937, lng: 78.9629, radius: 500 });
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/attendance/admin/settings/office');
      if (data && data.value) setOffice(data.value);
    } catch (err) {
      console.error('Failed to fetch settings', err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/attendance/admin/settings/office', office);
      toast.success('Office settings updated successfully!');
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const setLocationToCurrent = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setOffice({ ...office, lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">System Settings</h1>
      
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center gap-4 bg-slate-50/50">
          <div className="h-12 w-12 bg-evergreen-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-evergreen-100">
            <Globe className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Office Geofencing</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Define office coordinates for attendance</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Latitude</label>
              <input 
                type="number" 
                step="any"
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm font-bold"
                value={office.lat}
                onChange={(e) => setOffice({ ...office, lat: parseFloat(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Longitude</label>
              <input 
                type="number" 
                step="any"
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm font-bold"
                value={office.lng}
                onChange={(e) => setOffice({ ...office, lng: parseFloat(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Allowed Radius (Meters)</label>
              <input 
                type="number" 
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm font-bold"
                value={office.radius}
                onChange={(e) => setOffice({ ...office, radius: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex items-end">
              <button 
                type="button"
                onClick={setLocationToCurrent}
                className="w-full bg-slate-900 text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
              >
                <Locate className="h-4 w-4" /> Use My Current Location
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-50">
            <button 
              type="submit" 
              disabled={saving}
              className="w-full bg-evergreen-600 text-white px-8 py-5 rounded-2xl font-black text-lg hover:bg-evergreen-700 transition-all shadow-xl shadow-evergreen-100 flex items-center justify-center gap-3"
            >
              {saving ? <Loader2 className="animate-spin h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
              SAVE OFFICE CONFIGURATION
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Reports = () => {
  const [tasks, setTasks] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    totalSpares: 0,
    serviceTypes: { complaint: 0, amc: 0, installation: 0 },
    engLeaderboard: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: tasksData } = await api.get('/tasks');
        const { data: engData } = await api.get('/employees/engineers');
        
        const total = tasksData.length;
        const completed = tasksData.filter(t => t.status === 'completed').length;
        const pending = tasksData.filter(t => t.status === 'pending').length;
        
        const totalSpares = tasksData.reduce((sum, t) => sum + (t.jobSheet?.totalCost || 0), 0);
        
        const serviceTypes = {
          complaint: tasksData.filter(t => t.type === 'complaint').length,
          amc: tasksData.filter(t => t.type === 'amc').length,
          installation: tasksData.filter(t => t.type === 'installation' || t.type === 'service').length
        };

        const leaderboard = engData.map(eng => {
          const engTasks = tasksData.filter(t => t.assignedTo?._id === eng._id && t.status === 'completed');
          const costGenerated = engTasks.reduce((sum, t) => sum + (t.jobSheet?.totalCost || 0), 0);
          return {
            name: eng.name,
            count: engTasks.length,
            cost: costGenerated,
            id: eng.employeeId
          };
        }).sort((a, b) => b.count - a.count);

        setTasks(tasksData);
        setEngineers(engData);
        setStats({ total, completed, pending, totalSpares, serviceTypes, engLeaderboard: leaderboard });
      } catch (err) {
        console.error('Failed to fetch report data', err);
      }
    };
    fetchData();
  }, []);

  const exportCSV = () => {
    const headers = ['Engineer Name', 'ID', 'Jobs Completed', 'Revenue (₹)'];
    const rows = stats.engLeaderboard.map(e => [e.name, e.id, e.count, e.cost]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(r => r.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Evergreen_Analytics_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAttendanceReport = async () => {
    try {
      const { data } = await api.get('/attendance/admin/range/2024-01-01/2100-12-31'); // Simplified for now, could be improved with range picker
      
      const headers = ['Date', 'Engineer Name', 'ID', 'Check-in', 'Check-out', 'Status'];
      const rows = data.map(log => [
        `"${new Date(log.date).toLocaleDateString()}"`,
        `"${log.user?.name || 'N/A'}"`,
        `"${log.user?.employeeId || 'N/A'}"`,
        `"${log.checkIn ? new Date(log.checkIn).toLocaleTimeString() : 'N/A'}"`,
        `"${log.checkOut ? new Date(log.checkOut).toLocaleTimeString() : 'N/A'}"`,
        `"${log.status || 'N/A'}"`
      ]);

      let csvContent = "\uFEFF" + headers.join(",") + "\n" + rows.map(r => r.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Full_Attendance_Report_${new Date().toLocaleDateString()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Full attendance report exported!');
    } catch (err) {
      toast.error('Failed to export attendance');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">System Analytics</h1>
          <p className="text-sm text-slate-500 mt-2 font-medium">Business performance and field operation insights.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <button 
            onClick={exportAttendanceReport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white px-5 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm border border-slate-100"
          >
            <Activity className="h-4 w-4 text-evergreen-600" /> Export Attendance
          </button>
          <button 
            onClick={exportCSV}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white px-5 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm border border-slate-100"
          >
            <Download className="h-4 w-4" /> Export Jobs CSV
          </button>
          <div className="flex-1 md:flex-none bg-evergreen-600 px-5 py-3 rounded-2xl text-sm font-bold text-white shadow-lg shadow-evergreen-100 flex items-center justify-center gap-2">
            <Calendar className="h-4 w-4" /> Last 30 Days
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
            <Activity className="h-20 w-20 text-blue-600" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Jobs</p>
          <h3 className="text-3xl font-black text-slate-900">{stats.total}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg w-fit">
            <TrendingUp className="h-3 w-3" /> 8.4% growth
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
            <CheckCircle2 className="h-20 w-20 text-evergreen-600" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Successful</p>
          <h3 className="text-3xl font-black text-slate-900">{stats.completed}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-evergreen-600 bg-evergreen-50 px-2 py-1 rounded-lg w-fit">
            <Activity className="h-3 w-3" /> {((stats.completed / stats.total) * 100 || 0).toFixed(1)}% success
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
            <IndianRupee className="h-20 w-20 text-purple-600" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Spares Revenue</p>
          <h3 className="text-3xl font-black text-slate-900">₹{stats.totalSpares.toLocaleString()}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-lg w-fit">
            <PieChart className="h-3 w-3" /> Revenue Share
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
            <Users className="h-20 w-20 text-orange-600" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Active Engineers</p>
          <h3 className="text-3xl font-black text-slate-900">{engineers.length}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg w-fit">
            <BarChart3 className="h-3 w-3" /> Load: {(stats.total / (engineers.length || 1)).toFixed(1)} tasks/eng
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-xl font-black text-slate-900">Engineer Leaderboard</h2>
            <BarChart3 className="h-5 w-5 text-slate-300" />
          </div>
          <div className="p-4">
            <div className="space-y-2">
              {stats.engLeaderboard.slice(0, 5).map((eng, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm border-2 ${
                      i === 0 ? 'bg-amber-50 border-amber-200 text-amber-600 shadow-sm' : 
                      i === 1 ? 'bg-slate-50 border-slate-200 text-slate-500' :
                      i === 2 ? 'bg-orange-50 border-orange-200 text-orange-600' :
                      'bg-white border-slate-100 text-slate-400'
                    }`}>
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{eng.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {eng.id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-900">{eng.count} Jobs</p>
                    <p className="text-[10px] font-bold text-evergreen-600 uppercase">₹{eng.cost.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6 bg-slate-50 border-t border-slate-100">
            <Link to="/admin/engineers" className="text-xs font-black text-slate-500 hover:text-evergreen-600 flex items-center justify-center gap-2 uppercase tracking-widest transition-colors">
              View Detailed Team Performance <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col h-full">
          <h2 className="text-xl font-black text-slate-900 mb-8">Service Type Mix</h2>
          <div className="flex-1 space-y-8">
            <div>
              <div className="flex justify-between text-xs font-black text-slate-500 uppercase tracking-widest mb-3">
                <span>Complaints</span>
                <span>{stats.serviceTypes.complaint}</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 rounded-full transition-all duration-1000" 
                  style={{ width: `${(stats.serviceTypes.complaint / stats.total) * 100 || 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-black text-slate-500 uppercase tracking-widest mb-3">
                <span>AMC Maintenance</span>
                <span>{stats.serviceTypes.amc}</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-1000" 
                  style={{ width: `${(stats.serviceTypes.amc / stats.total) * 100 || 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-black text-slate-500 uppercase tracking-widest mb-3">
                <span>Installation/Service</span>
                <span>{stats.serviceTypes.installation}</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-evergreen-500 rounded-full transition-all duration-1000" 
                  style={{ width: `${(stats.serviceTypes.installation / stats.total) * 100 || 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-10 text-center">
            <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Insight</p>
              <p className="text-sm text-slate-700 font-medium leading-relaxed">
                Most revenue is generated through <b>Complaints</b> this month. Focus on converting them to <b>AMC</b> for stable growth.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { searchQuery, setSearchQuery } = useSearch();

  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard, path: '/admin' },
    { name: 'Engineers', icon: Users, path: '/admin/engineers' },
    { name: 'Tasks & Calls', icon: ClipboardList, path: '/admin/tasks' },
    { name: 'AMC Management', icon: ShieldCheck, path: '/admin/amc' },
    { name: 'Live GPS Tracking', icon: Map, path: '/admin/tracking' },
    { name: 'Attendance Logs', icon: Activity, path: '/admin/attendance' },
    { name: 'Reports', icon: FileText, path: '/admin/reports' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Backdrop for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 w-72 bg-evergreen-950 text-white flex flex-col shadow-2xl z-[70] transition-transform duration-300 lg:translate-x-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:flex`}>
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-evergreen-500 rounded-xl flex items-center justify-center shadow-lg shadow-evergreen-900/20">
              <Leaf className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight leading-none">Evergreen</h2>
              <span className="text-[10px] font-bold text-evergreen-400 tracking-[0.2em] uppercase">Control Panel</span>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-white/5 rounded-lg text-white/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search for Mobile in Sidebar */}
        <div className="p-6 lg:hidden border-b border-white/5">
          <div className="flex items-center bg-white/5 rounded-xl px-4 py-2 group focus-within:ring-2 focus-within:ring-evergreen-500 transition-all">
            <Search className="h-4 w-4 text-white/40 group-focus-within:text-white" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-sm ml-3 w-full text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-evergreen-600 text-white shadow-lg shadow-evergreen-900/40'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className={`h-5 w-5 transition-colors ${isActive ? 'text-white' : 'text-white/40 group-hover:text-white'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="bg-evergreen-900/50 p-4 rounded-2xl border border-white/5">
            <p className="text-[10px] font-bold text-evergreen-400 uppercase tracking-widest mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-evergreen-400 animate-pulse"></div>
              <p className="text-xs text-white/80">All Systems Operational</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="engineers" element={<ManageEngineers />} />
            <Route path="tasks" element={<ManageTasks />} />
            <Route path="amc" element={<AMCAdmin />} />
            <Route path="tracking" element={<LiveTracking />} />
            <Route path="attendance" element={<AttendanceAdmin />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;