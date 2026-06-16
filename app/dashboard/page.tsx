// app/dashboard/page.tsx (ou components/dashboard/Dashboard.tsx)
'use client';

import { motion } from 'framer-motion';
import { 
  FaUserInjured, FaUserMd, FaCalendarCheck, FaPills, 
  FaArrowUp, FaArrowDown, FaHeartbeat, FaClock, 
  FaCheckCircle, FaExclamationTriangle 
} from 'react-icons/fa';
import {
  AreaChart, Area, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import Card from '../components/common/Card'; 

const Dashboard = () => {
  const statsCards = [
    { title: 'Patients', value: 1250, icon: FaUserInjured, color: '#667eea', change: '+12%', trend: 'up' },
    { title: 'Médecins', value: 45, icon: FaUserMd, color: '#764ba2', change: '+5%', trend: 'up' },
    { title: 'Rendez-vous', value: 89, icon: FaCalendarCheck, color: '#10b981', change: '+8%', trend: 'up' },
    { title: 'Médicaments', value: 234, icon: FaPills, color: '#f59e0b', change: '-3%', trend: 'down' }
  ];

  const admissionsData = [
    { month: 'Jan', admissions: 65, urgences: 28 }, { month: 'Fév', admissions: 59, urgences: 32 },
    { month: 'Mar', admissions: 80, urgences: 41 }, { month: 'Avr', admissions: 81, urgences: 37 },
    { month: 'Mai', admissions: 56, urgences: 25 }, { month: 'Jun', admissions: 55, urgences: 29 },
    { month: 'Jul', admissions: 40, urgences: 20 }
  ];

  const specialtiesData = [
    { name: 'Cardiologie', value: 35 }, { name: 'Pédiatrie', value: 25 },
    { name: 'Urgences', value: 20 }, { name: 'Chirurgie', value: 15 }, 
    { name: 'Radiologie', value: 5 }
  ];
  const COLORS = ['#667eea', '#764ba2', '#10b981', '#f59e0b', '#ef4444'];

  const recentActivities = [
    { id: 1, patient: 'Jean Dupont', action: 'Admission', time: 'Il y a 10 min', status: 'danger', icon: FaExclamationTriangle, bgColor: 'bg-red-100', textColor: 'text-red-600', badgeColor: 'bg-red-100 text-red-800' },
    { id: 2, patient: 'Marie Martin', action: 'Consultation', time: 'Il y a 25 min', status: 'success', icon: FaCheckCircle, bgColor: 'bg-green-100', textColor: 'text-green-600', badgeColor: 'bg-green-100 text-green-800' },
    { id: 3, patient: 'Pierre Durand', action: 'Sortie', time: 'Il y a 1h', status: 'info', icon: FaClock, bgColor: 'bg-blue-100', textColor: 'text-blue-600', badgeColor: 'bg-blue-100 text-blue-800' },
    { id: 4, patient: 'Sophie Lambert', action: 'Intervention', time: 'Il y a 2h', status: 'warning', icon: FaHeartbeat, bgColor: 'bg-amber-100', textColor: 'text-amber-600', badgeColor: 'bg-amber-100 text-amber-800' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((card, idx) => (
          <motion.div key={card.title} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: idx * 0.1 }}>
            <Card className="h-full">
              <Card.Body>
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="text-sm font-medium text-gray-500">{card.title}</h6>
                    <h3 className="mt-1 text-3xl font-bold text-gray-800">{card.value}</h3>
                    <div className={`mt-2 flex items-center gap-1 text-sm ${card.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {card.change}
                      {card.trend === 'up' ? <FaArrowUp size={12} /> : <FaArrowDown size={12} />}
                    </div>
                  </div>
                  <div className="rounded-full p-3" style={{ background: `linear-gradient(135deg, ${card.color}20, ${card.color}40)` }}>
                    <card.icon className="text-2xl" style={{ color: card.color }} />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <Card>
            <Card.Header>Évolution des admissions</Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={admissionsData}>
                  <defs>
                    <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorUrgences" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#764ba2" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#764ba2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip contentStyle={{ backgroundColor: 'white', borderRadius: '0.5rem', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                  <Legend />
                  <Area type="monotone" dataKey="admissions" stroke="#667eea" fillOpacity={1} fill="url(#colorAdmissions)" name="Admissions" />
                  <Area type="monotone" dataKey="urgences" stroke="#764ba2" fillOpacity={1} fill="url(#colorUrgences)" name="Urgences" />
                </AreaChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
          <Card>
            <Card.Header>Répartition par spécialité</Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={specialtiesData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} outerRadius={80} dataKey="value">
                    {specialtiesData.map((_, idx) => <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </motion.div>
      </div>

      {/* Activities & Appointments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
          <Card>
            <Card.Header className="flex justify-between items-center">
              <span>Activités récentes</span>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">4 nouvelles</span>
            </Card.Header>
            <Card.Body>
              <div className="space-y-4">
                {recentActivities.map(act => (
                  <div key={act.id} className="flex items-center gap-4 rounded-lg p-2 transition hover:bg-gray-50">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ${act.bgColor} ${act.textColor}`}>
                      <act.icon />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{act.patient}</p>
                      <p className="text-sm text-gray-500">{act.action}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${act.badgeColor}`}>{act.time}</span>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
          <Card>
            <Card.Header>Rendez-vous du jour</Card.Header>
            <Card.Body>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                  <div>
                    <p className="font-medium">Dr. Martin Dupont</p>
                    <p className="text-sm text-gray-500">Cardiologie - 09:30</p>
                  </div>
                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">Jean Dupont</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                  <div>
                    <p className="font-medium">Dr. Sophie Bernard</p>
                    <p className="text-sm text-gray-500">Pédiatrie - 10:00</p>
                  </div>
                  <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">Lucas Petit</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                  <div>
                    <p className="font-medium">Dr. Philippe Moreau</p>
                    <p className="text-sm text-gray-500">Chirurgie - 11:30</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">Michel Dubois</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;