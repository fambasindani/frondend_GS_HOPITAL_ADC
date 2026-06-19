'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FaArrowLeft, FaUserMd, FaCalendarAlt} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { soinInfirmierService } from '@/app/services/soinInfirmierService';
import Loading from '@/app/ui/Loading';

export default function SoinInfirmierDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [soin, setSoin] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      router.push('/hospitalisations/soins');
      return;
    }
    soinInfirmierService.getById(Number(id))
      .then(setSoin)
      .catch(() => {
        toast.error('Erreur de chargement');
        router.push('/hospitalisations/soins');
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) return <Loading size="lg" text="Chargement du soin..." />;
  if (!soin) return <div className="p-6 text-center">Soin non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.push('/hospitalisations/soins')}
          className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6"
        >
          <FaArrowLeft /> Retour à la liste
        </button>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          {/* En-tête */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <h1 className="text-white text-2xl font-bold">{soin.typeSoin}</h1>
            <p className="text-indigo-100">
              Soin infirmier #{soin.idSoin}
            </p>
          </div>

          {/* Corps */}
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong><FaCalendarAlt className="inline mr-1" /> Date :</strong>
                <span className="ml-1">{format(new Date(soin.dateSoin), 'dd/MM/yyyy à HH:mm', { locale: fr })}</span>
              </div>
              <div>
                <strong><FaUserMd className="inline mr-1" /> Infirmier :</strong>
                <span className="ml-1">{soin.infirmierNom || `ID ${soin.idInfirmier}`}</span>
              </div>
              <div className="md:col-span-2">
                <strong>Hospitalisation :</strong>
                <span className="ml-1">#{soin.idHospitalisation}</span>
                <span className="ml-2 text-gray-500">— {soin.patientNom || 'Patient inconnu'}</span>
              </div>
              <div className="md:col-span-2">
                <strong>Description :</strong>
                <p className="mt-1 text-gray-700 whitespace-pre-wrap">{soin.description || 'Aucune description'}</p>
              </div>
              <div className="md:col-span-2">
                <strong>Observations :</strong>
                <p className="mt-1 text-gray-700 whitespace-pre-wrap">{soin.observations || 'Aucune observation'}</p>
              </div>
              <div>
                <strong>Signature infirmier :</strong>
                <span className="ml-1">{soin.signatureInfirmier ? '✓ Signé' : '✗ Non signé'}</span>
              </div>
            </div>

            {/* Boutons d'action (facultatif) */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => router.push(`/hospitalisations/soins/${soin.idSoin}/modifier`)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500"
              >
                Modifier
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}