'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { 
  FaArrowLeft, FaPills, FaFlask, FaClipboardList, FaDollarSign, 
  FaBoxes, FaEdit, FaTrash, FaShieldAlt, FaInfoCircle, FaThermometerHalf 
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { medicamentService } from '@/app/services/medicamentService';
import { Medicament } from '@/app/types/medicament';

export default function MedicamentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [medicament, setMedicament] = useState<Medicament | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      medicamentService.getById(Number(id))
        .then(setMedicament)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer "${medicament?.nomCommercial}" ?` });
    if (!ok) return;
    try {
      await medicamentService.delete(Number(id));
      toast.success('Médicament supprimé');
      router.push('/pharmacie/medicaments');
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <Loading />;
  if (!medicament) return <div className="p-10 text-center text-gray-500">Médicament introuvable.</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">{medicament.nomCommercial}</h1>
              <p className="flex items-center gap-2 opacity-90 font-mono">
                <FaPills /> CIP: {medicament.codeCip} {medicament.codeCis && `| CIS: ${medicament.codeCis}`}
              </p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${medicament.actif ? 'bg-emerald-500/20 text-emerald-100' : 'bg-red-500/20 text-red-100'}`}>
              {medicament.actif ? 'Actif' : 'Inactif'}
            </span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Grille d'infos principales */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InfoGroup title="Informations Pharmaceutiques" icon={FaInfoCircle}>
              <DetailRow label="Dénomination" value={medicament.denominationCommune} />
              <DetailRow label="Forme" value={medicament.formePharmaceutique} />
              <DetailRow label="Dosage" value={medicament.dosage} />
              <DetailRow label="Voie" value={medicament.voieAdministration} />
            </InfoGroup>

            <InfoGroup title="Composition" icon={FaFlask}>
              <p className="text-sm text-gray-600 leading-relaxed italic">{medicament.substanceActive || 'Composition non précisée'}</p>
            </InfoGroup>
          </section>

          {/* Section Médicale */}
          <section className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><FaClipboardList /> Données Médicales</h3>
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <p><strong>Indications:</strong><br/>{medicament.indications || 'N/A'}</p>
              <p><strong>Précautions:</strong><br/>{medicament.precautionsEmploi || 'N/A'}</p>
            </div>
          </section>

          {/* Stock et Prix (Correction ici avec $) */}
          <section className="grid md:grid-cols-3 gap-6">
            <StatCard title="Stock" value={medicament.stockMinimum} icon={FaBoxes} sub="Minimum requis" />
            <StatCard title="Prix Vente" value={`$${medicament.prixVente}`} icon={FaDollarSign} sub={`Taux: ${medicament.tauxRemboursement}%`} />
            <StatCard title="Conservation" value={medicament.temperatureConservation || 'Ambiante'} icon={FaThermometerHalf} sub={`${medicament.dureeConservationMois} mois`} />
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50 flex justify-end gap-3 border-t">
          <button onClick={() => router.push(`/pharmacie/medicaments/${id}/modifier`)} className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg font-semibold text-sm hover:bg-gray-50 transition">Modifier</button>
          <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition">Supprimer</button>
        </div>
      </div>
    </div>
  );
}

function InfoGroup({ title, icon: Icon, children }: any) {
  return (
    <div>
      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Icon className="text-indigo-500" /> {title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: any) {
  return <p className="text-sm"><span className="text-gray-500">{label}:</span> <span className="font-medium text-gray-900 ml-2">{value || '-'}</span></p>;
}

function StatCard({ title, value, icon: Icon, sub }: any) {
  return (
    <div className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <p className="text-xs font-bold text-gray-400 uppercase">{title}</p>
        <Icon className="text-indigo-500" />
      </div>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <p className="text-[10px] text-gray-400 uppercase">{sub}</p>
    </div>
  );
}