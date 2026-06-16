'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaChartLine, FaPills, FaEuroSign, FaBoxes, FaDollarSign } from 'react-icons/fa';
import { delivranceService } from '@/app/services/delivranceService';
import type{ DelivranceStatistiques } from '@/app/types/delivrance';
import Loading from '@/app/ui/Loading';

export default function DelivranceStatistique() {
  const router = useRouter();
  const [stats, setStats] = useState<DelivranceStatistiques | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    delivranceService.getStatistiques()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!stats) return <div className="p-6 text-center">Impossible de charger les statistiques</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6">
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold mb-6">Statistiques des délivrances</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <FaPills className="text-indigo-600 text-3xl mb-2" />
            <p className="text-gray-500">Total délivrances</p>
            <p className="text-3xl font-bold">{stats.totalDelivrances}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <FaChartLine className="text-green-600 text-3xl mb-2" />
            <p className="text-gray-500">Ce mois</p>
            <p className="text-3xl font-bold">{stats.delivrancesCeMois}</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <FaDollarSign className="text-yellow-600 text-3xl mb-2" />
            <p className="text-gray-500">Montant total</p>
            <p className="text-3xl font-bold">{stats.montantTotal.toFixed(2)} $</p>
          </div>
        </div>

        {stats.topMedicaments && stats.topMedicaments.length > 0 && (
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <FaBoxes /> Top médicaments délivrés
            </h2>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr><th className="px-4 py-2 text-left">Médicament</th><th className="px-4 py-2 text-right">Quantité</th></tr>
              </thead>
              <tbody>
                {stats.topMedicaments.map((med, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="px-4 py-2">{med.nom}</td>
                    <td className="px-4 py-2 text-right">{med.quantiteTotale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}