'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaFlask, FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaEye, FaPrint, FaCalendarAlt, FaUserMd, FaUser } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { format } from 'date-fns';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { examenService } from '@/app/services/examenService';
import { categorieExamenService } from '@/app/services/categorieExamenService';
import type { Examen, CategorieExamen } from '@/app/types/examen';

const statutOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'Prescrit', label: 'Prescrit' },
    { value: 'Planifié', label: 'Planifié' },
    { value: 'Réalisé', label: 'Réalisé' },
    { value: 'Validé', label: 'Validé' },
    { value: 'Annulé', label: 'Annulé' },
];

const statutColors: Record<string, string> = {
    Prescrit: 'bg-yellow-100 text-yellow-800',
    Planifié: 'bg-blue-100 text-blue-800',
    Réalisé: 'bg-green-100 text-green-800',
    Validé: 'bg-indigo-100 text-indigo-800',
    Annulé: 'bg-red-100 text-red-800',
};

export default function ExamenList() {
    const router = useRouter();
    const confirm = useConfirm();
    const [pagedData, setPagedData] = useState<any>(null);
    const [categories, setCategories] = useState<CategorieExamen[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatut, setSelectedStatut] = useState('');
    const [selectedCategorie, setSelectedCategorie] = useState<number | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

    const fetchData = async () => {
        setLoading(true);
        try {
            // Ici on pourrait faire une recherche avancée, mais pour l'instant on utilise getAll
            // Le backend n'a pas encore de search avancé, on filtre côté front
            const data = await examenService.getAll(paginationParams.pageIndex, paginationParams.pageSize);

            // Filtrage côté front (le backend n'a pas de search avancé)
            let filteredItems = data.items;
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                filteredItems = filteredItems.filter(e =>
                    e.numeroExamen.toLowerCase().includes(term) ||
                    e.patientNom?.toLowerCase().includes(term) ||
                    e.typeExamen?.toLowerCase().includes(term) ||
                    e.medecinNom?.toLowerCase().includes(term)
                );
            }
            if (selectedStatut) {
                filteredItems = filteredItems.filter(e => e.statut === selectedStatut);
            }
            if (selectedCategorie) {
                filteredItems = filteredItems.filter(e => e.idCategorieExamen === selectedCategorie);
            }
            setPagedData({
                ...data,
                items: filteredItems,
                totalCount: filteredItems.length,
                totalPages: Math.ceil(filteredItems.length / paginationParams.pageSize),
            });
        } catch (error) {
            toast.error('Erreur lors du chargement des examens');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        categorieExamenService.getAllList().then(setCategories).catch(console.error);
    }, [paginationParams.pageIndex]);

    // Rafraîchir quand les filtres changent
    useEffect(() => {
        if (!loading) fetchData();
    }, [searchTerm, selectedStatut, selectedCategorie]);

    const handleDelete = async (examen: Examen) => {
        const ok = await confirm({
            title: 'Confirmation de suppression',
            message: `Supprimer l'examen ${examen.numeroExamen} ?`,
            confirmText: 'Oui, supprimer',
            cancelText: 'Annuler',
            confirmColor: '#d33',
        });
        if (!ok) return;
        try {
            await examenService.delete(examen.idExamen);
            toast.success('Examen supprimé');
            fetchData();
        } catch (error) {
            toast.error('Erreur lors de la suppression');
        }
    };

    const handleEdit = (examen: Examen) => router.push(`/examens/modifier/${examen.idExamen}`);
    const handleViewDetails = (examen: Examen) => router.push(`/examens/details/${examen.idExamen}`);
    const handlePrint = (examen: Examen) => router.push(`/examens/${examen.idExamen}/impression`);
    const handleAdd = () => router.push('/examens/nouveau');
    const handlePageChange = (page: number) => {
        setPaginationParams(prev => ({ ...prev, pageIndex: page }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedStatut('');
        setSelectedCategorie(null);
        setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
    };

    const getStatutBadge = (statut: string) => {
        return (
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statutColors[statut] || 'bg-gray-100 text-gray-800'}`}>
                {statut}
            </span>
        );
    };

    if (loading) return <Loading size="lg" text="Chargement des examens..." />;

    return (
        <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-800">Gestion des examens</h2>
                        <p className="text-sm text-gray-500">
                            <FaFlask className="inline mr-1" /> {pagedData?.totalCount || 0} examen(s) trouvé(s)
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <FaFilter /> Filtres
                        </button>
                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                        >
                            <FaPlus /> Nouvel examen
                        </button>
                    </div>
                </div>

                {/* Filtres */}
                {showFilters && (
                    <div className="mt-6 border-t border-gray-200 pt-6">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                            <form onSubmit={handleSearch} className="flex gap-2 col-span-2">
                                <input
                                    type="text"
                                    placeholder="Rechercher par n° examen, patient, type..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="block w-full py-2 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                                <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500">
                                    <FaSearch />
                                </button>
                            </form>
                            <select
                                value={selectedStatut}
                                onChange={(e) => setSelectedStatut(e.target.value)}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            >
                                {statutOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <select
                                value={selectedCategorie ?? ''}
                                onChange={(e) => setSelectedCategorie(e.target.value ? Number(e.target.value) : null)}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            >
                                <option value="">Toutes catégories</option>
                                {categories.map(c => (
                                    <option key={c.idCategorieExamen} value={c.idCategorieExamen}>{c.libelle}</option>
                                ))}
                            </select>
                        </div>
                        {(selectedStatut || selectedCategorie || searchTerm) && (
                            <div className="mt-4 text-right">
                                <button onClick={clearFilters} className="text-sm text-red-600 hover:text-red-700">
                                    Effacer les filtres
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Table */}
            {pagedData?.items?.length === 0 ? (
                <div className="rounded-lg bg-white p-12 text-center shadow-sm">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                        <FaFlask size={40} />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-gray-800">Aucun examen trouvé</h3>
                    <p className="text-gray-500">
                        {searchTerm || selectedStatut || selectedCategorie
                            ? 'Aucun résultat pour vos critères'
                            : 'Commencez par ajouter un nouvel examen'}
                    </p>
                    {(searchTerm || selectedStatut || selectedCategorie) && (
                        <button onClick={clearFilters} className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700">
                            Effacer les filtres
                        </button>
                    )}
                </div>
            ) : (
                <>
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">N° Examen</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Patient</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Médecin</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Catégorie</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Statut</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {pagedData.items.map((examen: Examen) => (
                                    <tr key={examen.idExamen} className="cursor-pointer transition hover:bg-gray-50">
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                                                {examen.numeroExamen}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                                            {examen.patientNom}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                            {examen.medecinNom}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                            {examen.typeExamen}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                                                {examen.libelleCategorie}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            {getStatutBadge(examen.statut)}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                            {format(new Date(examen.datePrescription), 'dd/MM/yyyy')}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => handleViewDetails(examen)}
                                                    className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                                                    title="Voir détails"
                                                >
                                                    <FaEye />
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(examen)}
                                                    className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                                                    title="Modifier"
                                                >
                                                    <FaEdit />
                                                </button>

                                                {/* Dans la colonne Actions, remplacer le bouton existant */}
                                                <button
                                                    onClick={() => {
                                                        router.push(`/examens/prescriptions/${examen.idPrescription}/impression`);
                                                    }}
                                                    className="rounded bg-green-100 p-1.5 text-green-600 hover:bg-green-200"
                                                    title="Imprimer tous les examens de la prescription"
                                                >
                                                    <FaPrint />
                                                </button>


                                                <button
                                                    onClick={() => handleDelete(examen)}
                                                    className="rounded bg-red-100 p-1.5 text-red-600 hover:bg-red-200"
                                                    title="Supprimer"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {pagedData.totalPages > 1 && (
                        <Pagination
                            pageIndex={pagedData.pageIndex}
                            totalPages={pagedData.totalPages}
                            totalCount={pagedData.totalCount}
                            pageSize={pagedData.pageSize}
                            onPageChange={handlePageChange}
                        />
                    )}
                </>
            )}
        </div>
    );
}