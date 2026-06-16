'use client';

import React, { useEffect, useState } from 'react';
import { FaUsers, FaCalendarAlt, FaVenusMars } from 'react-icons/fa';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';

import Loading from '@/app/ui/Loading';
import type { PatientStats } from '@/app/types/patient';
import { patientService } from '@/app/services/patientService';


ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const PatientStats: React.FC = () => {
  const [stats, setStats] = useState<PatientStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await patientService.getStatistiques();
        setStats(data);
      } catch (error) {
        console.error('Erreur chargement stats:', error);
        toast.error('Erreur lors du chargement des statistiques');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <Loading size="lg" text="Chargement des statistiques..." />;
  }

  if (!stats) return null;

  const genreChartData = {
    labels: stats.parGenre.map(g => g.genre),
    datasets: [{
      data: stats.parGenre.map(g => g.nombre),
      backgroundColor: ['#667eea', '#764ba2'],
      borderWidth: 0,
    }],
  };

  const groupeSanguinChartData = {
    labels: stats.parGroupeSanguin.map(g => g.groupeSanguin),
    datasets: [{
      data: stats.parGroupeSanguin.map(g => g.nombre),
      backgroundColor: '#10b981',
    }],
  };

  const situationFamilialeChartData = {
    labels: stats.parSituationFamiliale.map(s => s.situationFamiliale),
    datasets: [{
      data: stats.parSituationFamiliale.map(s => s.nombre),
      backgroundColor: '#f59e0b',
    }],
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Statistiques patients</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
          <FaUsers className="text-4xl text-indigo-500 mx-auto mb-3" />
          <h3 className="text-3xl font-bold text-gray-800">{stats.totalPatients}</h3>
          <p className="text-gray-500">Total patients</p>
        </div>
        <div className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
          <FaCalendarAlt className="text-4xl text-blue-500 mx-auto mb-3" />
          <h3 className="text-3xl font-bold text-gray-800">{stats.patientsRecents}</h3>
          <p className="text-gray-500">Nouveaux (30 jours)</p>
        </div>
        <div className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition">
          <FaVenusMars className="text-4xl text-purple-500 mx-auto mb-3" />
          <h3 className="text-3xl font-bold text-gray-800">
            {stats.parGenre.reduce((acc, g) => acc + g.nombre, 0)}
          </h3>
          <p className="text-gray-500">Répartition par genre</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
            <h5 className="font-semibold text-gray-800">Répartition par genre</h5>
          </div>
          <div className="p-4 h-80">
            <Pie data={genreChartData} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
            <h5 className="font-semibold text-gray-800">Répartition par groupe sanguin</h5>
          </div>
          <div className="p-4 h-80">
            <Bar
              data={groupeSanguinChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top' } },
              }}
            />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
            <h5 className="font-semibold text-gray-800">Répartition par situation familiale</h5>
          </div>
          <div className="p-4 h-80">
            <Bar
              data={situationFamilialeChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top' } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientStats;