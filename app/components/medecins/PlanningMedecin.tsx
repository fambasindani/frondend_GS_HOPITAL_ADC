'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCalendarAlt, FaUser, FaStethoscope } from 'react-icons/fa';
import { PagedResult } from '@/app/types/pagination';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { RendezVous } from '@/app/types/planningService';
import { planningService } from '@/app/services/planningService ';
import { FormSelect } from '../common/FormSelect';

// ✅ Options de statut avec les valeurs exactes de l'enum (avec accents)
const statutOptions = [
  { value: '', label: 'Tous les statuts' },
  { value: 'Programmé', label: 'Programmé' },
  { value: 'Confirmé', label: 'Confirmé' },
  { value: 'Annulé', label: 'Annulé' },
  { value: 'Terminé', label: 'Terminé' },
  { value: 'NonPrésenté', label: 'Non présenté' },
];

// Couleurs pour chaque statut (clés exactes)
const badgeStyles: Record<string, string> = {
  'Programmé': 'bg-blue-100 text-blue-800',
  'Confirmé': 'bg-green-100 text-green-800',
  'Annulé': 'bg-red-100 text-red-800',
  'Terminé': 'bg-gray-100 text-gray-800',
  'NonPrésenté': 'bg-yellow-100 text-yellow-800',
};

const PlanningMedecin: React.FC = () => {
  // À adapter : récupérer l'ID du médecin connecté (ex: depuis le contexte d'authentification)
  // Pour l'exemple, on utilise 0 comme fallback (tous les médecins)
  const medecinId = 0; // À remplacer par la vraie valeur

  const [pagedData, setPagedData] = useState<PagedResult<RendezVous> | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    start: '',
    end: '',
    statut: '',
  });
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [stats, setStats] = useState({ aujourdhui: 0 });

  useEffect(() => {
    fetchRendezVous();
    fetchStats();
  }, [pagination, filters]);

  const fetchRendezVous = async () => {
    setLoading(true);
    try {
      const params: any = {
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
        idMedecin: medecinId || undefined, // si medecinId > 0
      };
      if (filters.start) params.start = filters.start;
      if (filters.end) params.end = filters.end;
      if (filters.statut) params.statut = filters.statut;
      const data = await planningService.getRendezVous(params);
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des rendez-vous');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Appel à l'endpoint stats/aujourdhui avec l'ID du médecin
      const statsData = await planningService.getStats(medecinId || undefined);
      setStats(statsData);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatutChange = async (rdvId: number, newStatut: string) => {
    try {
      await planningService.updateStatut(rdvId, newStatut);
      toast.success('Statut mis à jour');
      fetchRendezVous();
      fetchStats();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const getStatutBadge = (statut: string) => {
    const style = badgeStyles[statut] || 'bg-gray-100 text-gray-800';
    return `inline-flex rounded-full px-2 py-1 text-xs font-semibold ${style}`;
  };

  if (loading) return <Loading size="lg" text="Chargement..." />;

  return (
    <div className="space-y-6 p-6">
      {/* En-tête avec statistiques */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Mon planning</h2>
            <p className="text-sm text-gray-500">
              <FaCalendarAlt className="mr-1 inline" /> Rendez-vous du médecin
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-indigo-50 px-4 py-2 text-center">
              <p className="text-xs text-indigo-600">Aujourd&apos;hui</p>
              <p className="text-2xl font-bold text-indigo-700">{stats.aujourdhui}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            type="datetime-local"
            value={filters.start}
            onChange={(e) => setFilters({ ...filters, start: e.target.value })}
            className="rounded-md border border-gray-300 p-2"
            placeholder="Date début"
          />
          <input
            type="datetime-local"
            value={filters.end}
            onChange={(e) => setFilters({ ...filters, end: e.target.value })}
            className="rounded-md border border-gray-300 p-2"
            placeholder="Date fin"
          />
          <FormSelect
            label="Statut"
            name="statut"
            options={statutOptions}
            value={filters.statut}
            onChange={(e) => setFilters({ ...filters, statut: e.target.value })}
            icon={<FaCalendarAlt />}
          />
        </div>
      </div>

      {/* Tableau des rendez-vous */}
      {loading ? (
        <Loading size="lg" text="Chargement du planning..." />
      ) : !pagedData?.items.length ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <FaCalendarAlt className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-semibold">Aucun rendez-vous</h3>
          <p className="text-gray-500">Aucun rendez-vous trouvé pour cette période.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date & heure</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Motif</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pagedData.items.map((rdv) => (
                <tr key={rdv.idRdv} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {new Date(rdv.dateRdv).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="flex items-center gap-2">
                      <FaUser className="text-gray-400" />
                      {rdv.patientNom} {rdv.patientPrenom}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{rdv.motif || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={getStatutBadge(rdv.statut)}>{rdv.statut}</span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={rdv.statut}
                      onChange={(e) => handleStatutChange(rdv.idRdv, e.target.value)}
                      className="rounded-md border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                      <option value="Programmé">Programmé</option>
                      <option value="Confirmé">Confirmé</option>
                      <option value="Annulé">Annulé</option>
                      <option value="Terminé">Terminé</option>
                      <option value="NonPrésenté">Non présenté</option>
                    </select>
                    {rdv.idConsultation && (
                      <button
                        onClick={() => window.location.href = `/consultations/${rdv.idConsultation}`}
                        className="ml-2 rounded bg-indigo-100 p-1 text-indigo-600 hover:bg-indigo-200"
                        title="Voir consultation"
                      >
                        <FaStethoscope />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagedData && pagedData.totalPages > 1 && (
        <Pagination
          pageIndex={pagedData.pageIndex}
          totalPages={pagedData.totalPages}
          totalCount={pagedData.totalCount}
          pageSize={pagedData.pageSize}
          onPageChange={(page) => setPagination({ ...pagination, pageIndex: page })}
        />
      )}
    </div>
  );
};

export default PlanningMedecin;