import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, ListTodo, MapPin, User, CheckCircle, Clock, ArrowRight, Leaf, Phone, Map as MapIcon, Loader2, Save, X, AlertCircle, TrendingUp, Calendar, CheckCircle2, Edit2, Settings, Plus, Trash2, MapPinOff, LogIn, LogOut, Activity, Circle, Filter, Navigation, Search, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 15, { animate: true });
    }
  }, [center, map]);
  return null;
};

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(true);

  const fetchTodos = async () => {
    try {
      const { data } = await api.get('/todos');
      setTodos(data);
    } catch (err) {
      console.error('Failed to fetch todos', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    try {
      const { data } = await api.post('/todos', { task: newTask, priority });
      setTodos([data, ...todos]);
      setNewTask('');
      toast.success('Task added to list!');
    } catch (err) {
      toast.error('Failed to add todo');
    }
  };

  const toggleTodo = async (id, completed) => {
    try {
      await api.patch(`/todos/${id}`, { completed: !completed });
      setTodos(todos.map(t => t._id === id ? { ...t, completed: !completed } : t));
    } catch (err) {
      toast.error('Failed to update todo');
    }
  };

  const deleteTodo = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch (err) {
      toast.error('Failed to delete todo');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Personal To-Do List</h1>
        <p className="text-slate-500 mt-1 font-medium">Manage your daily field tasks and reminders.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
        <form onSubmit={handleAddTodo} className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Add a new task..."
            className="flex-1 px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm font-bold transition-all"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <select
            className="px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm font-bold bg-white"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <button
            type="submit"
            className="bg-evergreen-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-evergreen-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-evergreen-100"
          >
            <Plus className="h-5 w-5" /> Add
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 italic flex items-center justify-center gap-2"><Loader2 className="animate-spin" /> Loading your list...</div>
        ) : todos.length === 0 ? (
          <div className="bg-slate-50 p-12 rounded-3xl border-2 border-dashed border-slate-200 text-center">
            <ListTodo className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No personal tasks yet. Add one above!</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div key={todo._id} className={`flex items-center justify-between p-5 bg-white rounded-2xl border transition-all ${todo.completed ? 'opacity-60 border-slate-100' : 'shadow-sm border-slate-100 hover:shadow-md hover:border-evergreen-200'}`}>
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <button onClick={() => toggleTodo(todo._id, todo.completed)} className="shrink-0">
                  {todo.completed ? <CheckCircle className="h-6 w-6 text-evergreen-500" /> : <Circle className="h-6 w-6 text-slate-300" />}
                </button>
                <div className="min-w-0">
                  <p className={`font-bold text-slate-900 truncate ${todo.completed ? 'line-through text-slate-400' : ''}`}>{todo.task}</p>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                    todo.priority === 'high' ? 'bg-red-50 text-red-600' :
                    todo.priority === 'medium' ? 'bg-blue-50 text-blue-600' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {todo.priority}
                  </span>
                </div>
              </div>
              <button onClick={() => deleteTodo(todo._id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const RouteMap = () => {
  const [tasks, setTasks] = useState([]);
  const [currentPos, setCurrentPos] = useState(null);
  const [mapCenter, setMapCenter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/tasks');
        setTasks(data.filter(t => t.status !== 'completed'));
        
        navigator.geolocation.getCurrentPosition((pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setCurrentPos(coords);
          setMapCenter(coords);
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-12 text-center text-slate-400 italic flex items-center justify-center gap-2"><Loader2 className="animate-spin" /> Loading Map...</div>;

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      <div className="p-6 bg-white border-b border-slate-200 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Route Optimization</h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{tasks.length} Pending Destinations</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setMapCenter(currentPos)}
            className="p-2 bg-slate-100 rounded-xl text-slate-600 hover:bg-slate-200 transition-all"
            title="My Location"
          >
            <Navigation className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 relative">
        <MapContainer 
          center={currentPos || [20.5937, 78.9629]} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          <RecenterMap center={mapCenter} />
          
          {currentPos && (
            <Marker position={currentPos}>
              <Popup>
                <div className="font-bold text-evergreen-600">Aap Yahan Hain</div>
              </Popup>
            </Marker>
          )}

          {tasks.map((task) => (
            task.location?.lat && (
              <Marker 
                key={task._id} 
                position={[task.location.lat, task.location.lng]}
                icon={L.icon({
                  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  className: 'hue-rotate-[90deg]' // Greenish marker for tasks
                })}
              >
                <Popup>
                  <div className="p-1">
                    <p className="font-bold text-slate-900">{task.title}</p>
                    <p className="text-[10px] text-slate-500 mb-2">{task.customerName}</p>
                    <Link 
                      to={`/engineer/tasks/${task._id}`}
                      className="text-[10px] bg-evergreen-600 text-white px-2 py-1 rounded font-bold"
                    >
                      View Details
                    </Link>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
        </MapContainer>

        <div className="absolute bottom-6 left-6 right-6 z-[1000] lg:w-96">
          <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-white/20">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Task Locations</h3>
            <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar pr-2">
              {tasks.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No pending tasks to route.</p>
              ) : (
                tasks.map(task => (
                  <button 
                    key={task._id} 
                    onClick={() => task.location?.lat && setMapCenter([task.location.lat, task.location.lng])}
                    className="w-full text-left p-3 bg-white hover:bg-evergreen-50 rounded-xl border border-slate-100 flex items-start gap-3 transition-all group"
                  >
                    <div className="h-8 w-8 bg-evergreen-50 group-hover:bg-evergreen-600 rounded-lg flex items-center justify-center shrink-0 transition-colors">
                      <MapPin className="h-4 w-4 text-evergreen-600 group-hover:text-white transition-colors" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{task.customerName}</p>
                      <p className="text-[10px] text-slate-500 truncate">{task.customerAddress}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Attendance = () => {
  const { updateUser } = useAuth();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/attendance/today');
      setStatus(data);
      const { data: histData } = await api.get('/attendance/history');
      setHistory(histData);
      
      // Also refresh user data to get updated isOnline status
      const { data: userData } = await api.get('/auth/me');
      updateUser(userData);
    } catch (err) {
      console.error('Failed to fetch attendance', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const today = new Date();
  const isSunday = today.getDay() === 0;
  const isAfter12 = today.getHours() >= 12;

  const handleCheckIn = () => {
    if (isSunday) {
      return setError('Aaj Sunday hai, office band hai.');
    }
    if (isAfter12) {
      return setError('Dopahar ke 12 baje ke baad Check-in band ho jata hai.');
    }
    if (!navigator.geolocation) {
      return setError('Geolocation is not supported by your browser');
    }

    setChecking(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const { data } = await api.post('/attendance/check-in', { lat: latitude, lng: longitude });
          setStatus(data.attendance);
          toast.success('Check-in successful!');
          fetchStatus();
        } catch (err) {
          setError(err.response?.data?.message || 'Check-in failed');
          toast.error(err.response?.data?.message || 'Check-in failed');
        } finally {
          setChecking(false);
        }
      },
      (err) => {
        setError('Location access denied. Please enable GPS.');
        toast.error('Location access denied');
        setChecking(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleCheckOut = async () => {
    try {
      setChecking(true);
      await api.post('/attendance/check-out');
      toast.success('Check-out successful!');
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-400 italic flex items-center justify-center gap-2"><Loader2 className="animate-spin" /> Fetching Status...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Daily Attendance</h1>
          <p className="text-slate-500 mt-1 font-medium">Mark your daily presence in the office range.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-evergreen-950 p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Calendar className="h-32 w-32 text-white" />
          </div>
          
          <p className="text-evergreen-400 text-xs font-black uppercase tracking-[0.2em] mb-3">Today's Status</p>
          <h2 className="text-white text-4xl font-black mb-8">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>

          <div className="flex flex-col items-center justify-center gap-6">
            {isSunday ? (
              <div className="bg-red-500/20 border border-red-500/30 text-red-200 p-8 rounded-3xl max-w-sm text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-black text-2xl uppercase tracking-tight">Sunday Closed</p>
                <p className="text-sm opacity-80 mt-2 font-medium">Aaj office band hai. Aap Monday se Saturday tak hi attendance mark kar sakte hain.</p>
              </div>
            ) : !status ? (
              <div className="space-y-4">
                {isAfter12 ? (
                  <div className="bg-orange-500/20 border border-orange-500/30 text-orange-200 p-6 rounded-3xl max-w-sm">
                    <MapPinOff className="h-10 w-10 mx-auto mb-3" />
                    <p className="font-bold text-lg">Check-in Window Closed</p>
                    <p className="text-xs opacity-80 mt-1">Dopahar ke 12 baje ke baad Check-in nahi ho sakta. Aapki aaj ki attendance Absent mark ho sakti hai.</p>
                  </div>
                ) : (
                  <button
                    onClick={handleCheckIn}
                    disabled={checking}
                    className="bg-evergreen-500 hover:bg-evergreen-400 text-white px-10 py-5 rounded-3xl font-black text-xl shadow-2xl shadow-evergreen-500/20 active:scale-95 transition-all flex items-center gap-3"
                  >
                    {checking ? <Loader2 className="h-6 w-6 animate-spin" /> : <LogIn className="h-6 w-6" />}
                    CHECK-IN NOW
                  </button>
                )}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" /> {error}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md">
                <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                  <p className="text-evergreen-400 text-[10px] font-black uppercase tracking-widest mb-1">Check-in</p>
                  <p className="text-white text-2xl font-black">{new Date(status.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                  <p className="text-evergreen-400 text-[10px] font-black uppercase tracking-widest mb-1">Check-out</p>
                  <p className="text-white text-2xl font-black">{status.checkOut ? new Date(status.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</p>
                </div>
                {!status.checkOut && (
                  <button
                    onClick={handleCheckOut}
                    disabled={checking}
                    className="md:col-span-2 bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-lg hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                  >
                    {checking ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogOut className="h-5 w-5" />}
                    END OF DAY CHECK-OUT
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-8">
          <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-evergreen-600" />
            Recent History
          </h3>
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="p-12 text-center text-slate-400 italic">No attendance records found.</div>
            ) : (
              history.map((log, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-slate-100">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(log.date).toLocaleDateString('en-IN', { weekday: 'long' })}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-6">
                    <div>
                      <p className="text-xs font-bold text-slate-500">Duration</p>
                      <p className="text-sm font-black text-slate-900">
                        {log.checkOut ? `${Math.round((new Date(log.checkOut) - new Date(log.checkIn)) / (1000 * 60 * 60))}h ${Math.round(((new Date(log.checkOut) - new Date(log.checkIn)) / (1000 * 60)) % 60)}m` : 'Active'}
                      </p>
                    </div>
                    <span className="bg-evergreen-100 text-evergreen-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-evergreen-200">
                      {log.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const EngineerOverview = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ pending: 0, completed: 0, todoCount: 0, successRate: 0 });
  const { user } = useAuth();
  const { searchQuery } = useSearch();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: tasksData } = await api.get('/tasks');
        const { data: todosData } = await api.get('/todos');
        
        const myTasks = tasksData.filter(t => t.assignedTo?._id === user?._id);
        const completed = myTasks.filter(t => t.status === 'completed');
        const pending = myTasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
        const successRate = myTasks.length > 0 ? (completed.length / myTasks.length) * 100 : 0;

        setTasks(myTasks);
        setStats({
          pending: pending.length,
          completed: completed.length,
          todoCount: todosData.filter(t => !t.completed).length,
          successRate: Math.round(successRate)
        });
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    fetchStats();
  }, [user]);

  const filteredTasks = tasks.filter(t => 
    t.status !== 'completed' && 
    t.status !== 'cancelled' &&
    (t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
     t.customerAddress.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-white shadow-xl flex items-center justify-center border-4 border-white overflow-hidden shrink-0">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-evergreen-600" />
            )}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">Welcome, {user?.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-sm md:text-base text-slate-500 font-medium">Field Operations Dashboard</p>
              <span className="bg-evergreen-100 text-evergreen-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">ID: {user?.employeeId}</span>
            </div>
          </div>
        </div>
        <div className="bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm w-full sm:w-auto flex flex-col items-center sm:items-end">
          <p className="text-[10px] font-black text-evergreen-600 uppercase tracking-widest mb-1">Today's Date</p>
          <p className="text-sm font-bold text-slate-700">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pending Tasks</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black text-slate-900">{stats.pending}</h3>
            <div className="h-10 w-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Completed Job</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black text-slate-900">{stats.completed}</h3>
            <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Success Rate</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black text-slate-900">{stats.successRate}%</h3>
            <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Activity className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pending To-Do</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black text-slate-900">{stats.todoCount}</h3>
            <div className="h-10 w-10 bg-evergreen-50 rounded-xl flex items-center justify-center text-evergreen-600">
              <ListTodo className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-evergreen-600" />
              Immediate Work Orders
            </h2>
            <Link to="/engineer/tasks" className="text-xs font-bold text-evergreen-600 hover:underline">View All Tasks</Link>
          </div>
          
          <div className="divide-y divide-slate-50">
            {filteredTasks.length === 0 ? (
              <div className="p-12 text-center">
                <div className="bg-slate-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <CheckCircle className="h-10 w-10" />
                </div>
                <p className="text-slate-500 font-medium italic">No matching tasks found.</p>
              </div>
            ) : (
              filteredTasks.slice(0, 3).map(task => (
                <div key={task._id} className="p-5 hover:bg-slate-50/50 transition-all group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-evergreen-700 transition-colors">{task.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                          task.type === 'complaint' ? 'bg-red-100 text-red-700' : 
                          task.type === 'amc' ? 'bg-blue-100 text-blue-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {task.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <MapPin className="h-3 w-3 text-evergreen-600" />
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customerAddress)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs truncate max-w-[200px] hover:text-evergreen-700 hover:underline transition-all flex items-center gap-1 font-medium"
                          onClick={(e) => e.stopPropagation()}
                          title="Open in Google Maps"
                        >
                          {task.customerAddress}
                          <Navigation className="h-2 w-2" />
                        </a>
                      </div>
                    </div>
                    
                    <Link
                      to={`/engineer/tasks/${task._id}`}
                      className="flex items-center gap-2 bg-evergreen-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-evergreen-700 transition-all shadow-md shadow-evergreen-100 w-fit"
                    >
                      Start Job <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-evergreen-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <Leaf className="h-32 w-32" />
            </div>
            <h3 className="text-lg font-bold mb-2">Service Excellence</h3>
            <p className="text-evergreen-200 text-xs leading-relaxed mb-4">
              Hamesha customer se signature lein aur completion report submit karein taaki payments on-time process ho sakein.
            </p>
            <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-evergreen-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Protocol</span>
              </div>
              <p className="text-[10px] text-evergreen-100">Job sheet submit karne se pehle photo click karna na bhulein.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('pending');
  const { searchQuery } = useSearch();

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.customerAddress.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filter === 'pending') return t.status !== 'completed' && t.status !== 'cancelled';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Work History</h1>
        <p className="text-sm md:text-base text-slate-500 mt-1">Manage all your assigned service calls.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 bg-slate-100 p-1.5 rounded-2xl w-full sm:w-fit shadow-inner">
        {['pending', 'completed', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
              filter === s ? 'bg-white text-evergreen-700 shadow-md' : 'text-slate-500 hover:bg-white/50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center">
            <ClipboardList className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium italic">No tasks found in this category.</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task._id} className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      task.status === 'completed' ? 'bg-evergreen-100 text-evergreen-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {task.status}
                    </span>
                    <span className="text-xs font-bold text-slate-400">Order #{task._id.slice(-6).toUpperCase()}</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">{task.title}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    <div className="flex items-center gap-2 text-slate-600">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-sm font-semibold">{task.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span className="text-sm font-medium">{task.customerPhone}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-500 sm:col-span-2 group/loc">
                      <MapPin className="h-4 w-4 text-slate-400 mt-1 shrink-0 group-hover/loc:text-evergreen-600 transition-colors" />
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customerAddress)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm leading-relaxed hover:text-evergreen-700 hover:underline transition-all flex items-center gap-1 font-medium break-words"
                        title="Open in Google Maps"
                      >
                        {task.customerAddress}
                        <Navigation className="h-3 w-3 shrink-0" />
                      </a>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 w-full md:w-auto">
                  <Link
                    to={`/engineer/tasks/${task._id}`}
                    className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                  >
                    View Job Details
                  </Link>
                  <a 
                    href={`tel:${task.customerPhone}`}
                    className="flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
                  >
                    Call Customer
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const JobSheet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [workDone, setWorkDone] = useState('');
  const [spareParts, setSpareParts] = useState([{ name: '' }]);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await api.get('/tasks');
        const currentTask = data.find(t => t._id === id);
        setTask(currentTask);
        if (currentTask.jobSheet) {
          setWorkDone(currentTask.jobSheet.workDone || '');
          setSpareParts(currentTask.jobSheet.spareParts?.length ? currentTask.jobSheet.spareParts : [{ name: '' }]);
        }
      } catch (err) {
        console.error('Failed to fetch task details', err);
      }
    };
    fetchTask();
  }, [id]);

  const addSparePart = () => setSpareParts([...spareParts, { name: '' }]);
  
  const removeSparePart = (index) => {
    const newParts = spareParts.filter((_, i) => i !== index);
    setSpareParts(newParts.length ? newParts : [{ name: '' }]);
  };

  const handleSpareChange = (index, field, value) => {
    const newParts = [...spareParts];
    newParts[index][field] = value;
    setSpareParts(newParts);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const filteredParts = spareParts.filter(p => p.name);

      await api.patch(`/tasks/${id}`, {
        status: 'completed',
        jobSheet: {
          workDone,
          spareParts: filteredParts.map(p => ({ name: p.name, cost: 0 })), // Cost set to 0 from engineer side
          totalCost: 0,
          completionDate: new Date()
        }
      });
      toast.success('Job sheet submitted successfully!');
      navigate('/engineer/tasks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return <div className="p-12 text-center text-slate-400 italic flex items-center justify-center gap-2"><Loader2 className="animate-spin" /> Loading Job Details...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button onClick={() => navigate(-1)} className="text-sm font-bold text-slate-400 hover:text-slate-600 mb-2 flex items-center gap-1">
            <X className="h-4 w-4" /> Back to List
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">Job Sheet Completion</h1>
        </div>
        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest w-fit ${
          task.status === 'completed' ? 'bg-evergreen-100 text-evergreen-700' : 'bg-orange-100 text-orange-700'
        }`}>
          Status: {task.status}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1 space-y-4 md:space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Customer Info</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold text-slate-900">{task.customerName}</p>
                <p className="text-xs text-slate-500 mt-1">{task.customerPhone}</p>
              </div>
              <div className="flex items-start gap-2 text-slate-600 group/loc">
                <MapPin className="h-4 w-4 text-slate-400 mt-1 shrink-0 group-hover/loc:text-evergreen-600 transition-colors" />
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.customerAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs leading-relaxed hover:text-evergreen-700 hover:underline transition-all flex items-center gap-1 font-medium break-words"
                  title="Open in Google Maps"
                >
                  {task.customerAddress}
                  <Navigation className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </div>
            <a 
              href={`tel:${task.customerPhone}`}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-3 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
            >
              <Phone className="h-4 w-4" /> Call Now
            </a>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Original Task</h3>
            <p className="text-sm font-bold text-slate-900 mb-1">{task.title}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{task.description}</p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100 space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <Edit2 className="h-4 w-4 text-evergreen-600" />
                Detailed Work Done
              </label>
              <textarea
                required
                rows="4"
                placeholder="Yahan likhein aapne kya-kya kaam kiya..."
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-evergreen-500/10 focus:border-evergreen-500 outline-none text-sm transition-all"
                value={workDone}
                onChange={(e) => setWorkDone(e.target.value)}
                disabled={task.status === 'completed'}
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <Settings className="h-4 w-4 text-evergreen-600" />
                  Spare Parts Used
                </label>
                {task.status !== 'completed' && (
                  <button type="button" onClick={addSparePart} className="text-xs font-bold text-evergreen-600 hover:text-evergreen-700 flex items-center gap-1 bg-evergreen-50 px-3 py-1.5 rounded-lg">
                    <Plus className="h-3 w-3" /> Add Item
                  </button>
                )}
              </div>
              
              <div className="space-y-3">
                {spareParts.map((part, index) => (
                  <div key={index} className="flex gap-3 items-start animate-in slide-in-from-right-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Spare Part Name"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-evergreen-500 outline-none text-sm"
                        value={part.name}
                        onChange={(e) => handleSpareChange(index, 'name', e.target.value)}
                        disabled={task.status === 'completed'}
                      />
                    </div>
                    {task.status !== 'completed' && spareParts.length > 1 && (
                      <button type="button" onClick={() => removeSparePart(index)} className="p-3 text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {task.status !== 'completed' ? (
              <div className="pt-6 border-t border-slate-50">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-evergreen-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-evergreen-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-evergreen-100 active:scale-[0.98]"
                >
                  {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Save className="h-5 w-5" /> Submit Job Sheet</>}
                </button>
              </div>
            ) : (
              <div className="pt-6 border-t border-slate-50 text-center">
                <div className="bg-evergreen-50 text-evergreen-700 p-4 rounded-2xl font-bold flex items-center justify-center gap-2">
                  <CheckCircle className="h-5 w-5" /> Task Successfully Completed
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

const AMCView = () => {
  const [amcs, setAmcs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAmcs = async () => {
    try {
      const { data } = await api.get('/amc/engineer');
      setAmcs(data);
    } catch (err) {
      console.error('Failed to fetch AMCs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAmcs();
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">My AMC Calls</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">Your assigned Annual Maintenance Contracts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic flex flex-col items-center gap-2">
            <Loader2 className="animate-spin h-8 w-8" />
            Loading AMCs...
          </div>
        ) : amcs.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic bg-white rounded-3xl border border-dashed border-slate-200">
            No AMC records assigned to you.
          </div>
        ) : (
          amcs.map((amc) => (
            <div key={amc._id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase">
                  {amc.visitCount} Visits
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-1">{amc.customerName}</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-4 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {amc.location}
              </p>
              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span className="font-bold text-slate-600">Date: {new Date(amc.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span className="font-bold text-slate-600">{amc.customerPhone}</span>
                </div>
              </div>
              <div className="mt-6 bg-slate-50 p-4 rounded-2xl group/amcloc">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Address</p>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(amc.customerAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-slate-600 leading-relaxed hover:text-evergreen-700 hover:underline transition-all flex items-center gap-1"
                  title="Open in Google Maps"
                >
                  {amc.customerAddress}
                  <Navigation className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const EngineerProfile = () => {
  const { user, updateUser } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({ 
    name: user?.name || '', 
    phone: user?.phone || '',
    dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : '',
    address: user?.address || '',
    profileImage: user?.profileImage || ''
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        return toast.error('Image size should be less than 1MB');
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profileImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const { data } = await api.patch('/auth/profile', formData);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
      setShowEditModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8 tracking-tight">Account Settings</h1>
      
      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="bg-evergreen-900 h-32 md:h-40 relative">
          <div className="absolute -bottom-10 md:-bottom-12 left-6 md:left-10 h-24 md:w-28 md:h-28 w-24 rounded-3xl bg-white shadow-lg flex items-center justify-center border-4 border-white overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <User className="h-12 w-12 text-evergreen-600" />
            )}
          </div>
        </div>
        <div className="pt-14 md:pt-16 p-6 md:p-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 pb-10 border-b border-slate-50">
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-none">{user?.name}</h2>
              <p className="text-evergreen-600 font-bold mt-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-evergreen-500 animate-pulse"></span>
                Field Engineer • ID: {user?.employeeId}
              </p>
            </div>
            <button 
              onClick={() => setShowEditModal(true)}
              className="w-full md:w-auto bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-evergreen-600 transition-all shadow-lg shadow-slate-200"
            >
              Update Profile
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Registered Email</label>
              <p className="text-base font-bold text-slate-700">{user?.email}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Primary Contact</label>
              <p className="text-base font-bold text-slate-700">{user?.phone || 'Not provided'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Date of Birth</label>
              <p className="text-base font-bold text-slate-700">
                {user?.dob ? new Date(user.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not provided'}
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Residential Address</label>
              <p className="text-base font-bold text-slate-700">{user?.address || 'Not provided'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Onboarding Date</label>
              <p className="text-base font-bold text-slate-700">{new Date(user?.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Verification</label>
              <div className="flex items-center gap-2 text-evergreen-600 font-bold">
                <CheckCircle className="h-4 w-4" /> Account Verified
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <h3 className="text-xl font-black text-slate-900">Edit Profile</h3>
              <button onClick={() => setShowEditModal(false)}><X className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
              <div className="flex flex-col items-center gap-3 mb-4">
                <div className="h-24 w-24 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative group">
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 text-slate-300" />
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Click to change photo</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm font-bold" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm font-bold" 
                  value={formData.phone} 
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Date of Birth</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm font-bold" 
                  value={formData.dob} 
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Address</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none text-sm font-bold h-20" 
                  value={formData.address} 
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                />
              </div>
              <button type="submit" disabled={isUpdating} className="w-full bg-evergreen-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-evergreen-100 flex items-center justify-center gap-2">
                {isUpdating ? <Loader2 className="h-5 w-5 animate-spin" /> : 'SAVE CHANGES'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const EngineerDashboard = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { searchQuery, setSearchQuery } = useSearch();
  const { user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/engineer' },
    { name: 'My Tasks', icon: ClipboardList, path: '/engineer/tasks' },
    { name: 'AMC Calls', icon: ShieldCheck, path: '/engineer/amc' },
    { name: 'Attendance', icon: Activity, path: '/engineer/attendance' },
    { name: 'To-Do List', icon: ListTodo, path: '/engineer/todo' },
    { name: 'Route Map', icon: MapIcon, path: '/engineer/map' },
    { name: 'My Profile', icon: User, path: '/engineer/profile' },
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

      {/* Sidebar for Engineer */}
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
              <span className="text-[10px] font-bold text-evergreen-400 tracking-[0.2em] uppercase">Field App</span>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-white/5 rounded-lg text-white/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Profile in Sidebar */}
        <div className="px-8 py-6 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 overflow-hidden">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="User" className="h-full w-full object-cover" />
              ) : (
                <User className="h-6 w-6 text-white/40" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white truncate">{user?.name}</p>
              <p className="text-[10px] font-bold text-evergreen-400 uppercase tracking-widest truncate">{user?.employeeId}</p>
            </div>
          </div>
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
            const isActive = location.pathname === item.path || (item.path !== '/engineer' && location.pathname.startsWith(item.path));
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
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <Routes>
            <Route index element={<EngineerOverview />} />
            <Route path="tasks" element={<MyTasks />} />
            <Route path="tasks/:id" element={<JobSheet />} />
            <Route path="amc" element={<AMCView />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="todo" element={<TodoList />} />
            <Route path="map" element={<RouteMap />} />
            <Route path="profile" element={<EngineerProfile />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default EngineerDashboard;
