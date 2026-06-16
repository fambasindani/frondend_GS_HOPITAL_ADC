'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaBuilding, FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaGlobe, FaIdCard, FaDollarSign, FaStar, FaEdit, FaTrash } from 'react-icons/fa';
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
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer le fournisseur "${fournisseur?.nomFournisseur}" ?`
    });
    if (!ok) return;
    try {
      await fournisseurService.delete(Number(id));
      toast.success('Fournisseur supprimé');
      router.push('/pharmacie/fournisseurs');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  if (loading) return <Loading />;
  if (!fournisseur) return <div className="p-6 text-center">Fournisseur non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold">{fournisseur.nomFournisseur}</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-white text-xl font-semibold">Fournisseur</h2>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${fournisseur.actif ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                {fournisseur.actif ? 'Actif' : 'Inactif'}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Informations principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><strong>Nom :</strong> {fournisseur.nomFournisseur}</div>
              <div><strong>Contact :</strong> {fournisseur.contactNom || '-'}</div>
              <div><strong>Fonction :</strong> {fournisseur.contactFonction || '-'}</div>
              <div><strong>Téléphone :</strong> {fournisseur.telephone || '-'}</div>
              <div><strong>Email :</strong> {fournisseur.email || '-'}</div>
              <div><strong>Site web :</strong> {fournisseur.siteWeb || '-'}</div>
              <div><strong>SIRET :</strong> {fournisseur.siret || '-'}</div>
              <div><strong>N° agrément :</strong> {fournisseur.numeroAgrement || '-'}</div>
              <div><strong>Conditions de paiement :</strong> {fournisseur.conditionsPaiement || '-'}</div>
              <div><strong>Délai de livraison :</strong> {fournisseur.delaiLivraison ? `${fournisseur.delaiLivraison} jours` : '-'}</div>
              <div><strong>Note :</strong> {fournisseur.note ? `${fournisseur.note}/5` : '-'}</div>
            </div>

            {/* Adresse */}
            {fournisseur.adresse && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><FaMapMarkerAlt /> Adresse</h3>
                <div>{fournisseur.adresse}</div>
              </div>
            )}

            {/* Boutons actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
              <button
                onClick={() => router.push(`/pharmacie/fournisseurs/${fournisseur.idFournisseur}/modifier`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"
              >
                <FaEdit /> Modifier
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2"
              >
                <FaTrash /> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}