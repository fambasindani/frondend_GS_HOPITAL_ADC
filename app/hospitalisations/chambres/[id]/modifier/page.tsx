'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ChambreForm from '@/app/components/chambres/ChambreForm';
import { chambreService } from '@/app/services/chambreService';
import Loading from '@/app/ui/Loading';
import { Chambre } from '@/app/types/chambre';

export default function ModifierChambrePage() {
  const { id } = useParams();
  const [chambre, setChambre] = useState<Chambre | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      chambreService.getById(Number(id))
        .then(setChambre)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <Loading />;
  if (!chambre) return <div className="p-6">Chambre non trouvée</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Modifier la chambre {chambre.numeroChambre}</h1>
      <ChambreForm initialData={chambre} isEditing />
    </div>
  );
}