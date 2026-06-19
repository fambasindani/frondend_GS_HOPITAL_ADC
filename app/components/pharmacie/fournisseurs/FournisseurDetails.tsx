'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { 
  FaArrowLeft, FaEdit, FaTrash, FaBuilding, FaUser, FaPhone, 
  FaEnvelope, FaMapMarkerAlt, FaGlobe, FaIdCard, FaClock, FaStar, FaInfoCircle 
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { fournisseurService } from '@/app/services/fournisseurService';
import { Fournisseur } from '@/app/types/fournisseur';

export default function FournisseurDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [fournisseur, setFournisseur] = useState<Fournisseur | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fournisseurService.getById(Number(id))
        .then(setFournisseur)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer "${fournisseur?.nomFournisseur}" ?` });
    if (!ok) return;
    try {
      await fournisseurService.delete(Number(id));
      toast.success('Fournisseur supprimé');
      router.push('/pharmacie/fournisseurs');
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <Loading />;
  if (!fournisseur) return <div className="p-10 text-center text-gray-500">Fournisseur introuvable.</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Moderne */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">{fournisseur.nomFournisseur}</h1>
              <p className="opacity-80 flex items-center gap-2"><FaBuilding /> Fournisseur agréé</p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${fournisseur.actif ? 'bg-emerald-500/20 text-emerald-100' : 'bg-red-500/20 text-red-100'}`}>
              {fournisseur.actif ? 'Actif' : 'Inactif'}
            </span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Section Contact & Identité */}
          <section className="grid md:grid-cols-2 gap-8">
            <InfoGroup title="Informations de Contact" icon={FaUser}>
              <DetailRow icon={FaUser} label="Contact" value={fournisseur.contactNom} sub={fournisseur.contactFonction} />
              <DetailRow icon={FaPhone} label="Téléphone" value={fournisseur.telephone} />
              <DetailRow icon={FaEnvelope} label="Email" value={fournisseur.email} />
              <DetailRow icon={FaGlobe} label="Site Web" value={fournisseur.siteWeb} />
            </InfoGroup>

            <InfoGroup title="Données Administratives" icon={FaIdCard}>
              <DetailRow icon={FaIdCard} label="SIRET" value={fournisseur.siret} />
              <DetailRow icon={FaIdCard} label="N° Agrément" value={fournisseur.numeroAgrement} />
              <DetailRow icon={FaClock} label="Délai livraison" value={fournisseur.delaiLivraison ? `${fournisseur.delaiLivraison} jours` : '-'} />
              <DetailRow icon={FaStar} label="Note" value={fournisseur.note ? `${fournisseur.note}/5` : '-'} />
            </InfoGroup>
          </section>

          {/* Adresse */}
          {fournisseur.adresse && (
            <section className="bg-gray-50 p-6 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><FaMapMarkerAlt className="text-indigo-500" /> Adresse</h3>
              <p className="text-gray-700">{fournisseur.adresse}</p>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50 flex justify-end gap-3 border-t">
          <button onClick={() => router.push(`/pharmacie/fournisseurs/${id}/modifier`)} className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg font-semibold text-sm hover:bg-gray-50 transition">Modifier</button>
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
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, sub }: any) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-gray-400 mt-0.5"><Icon size={14} /></div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="font-medium text-gray-900">{value || '-'}</p>
        {sub && <p className="text-xs text-gray-500">{sub}</p>}
      </div>
    </div>
  );
}