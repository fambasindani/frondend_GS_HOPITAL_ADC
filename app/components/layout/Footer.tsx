// components/layout/Footer.tsx
'use client';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white py-4">
      <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 text-sm text-gray-500 md:flex-row">
        <div className="text-center md:text-left">
          &copy; {currentYear} <strong className="font-semibold text-indigo-600">Hôpital Saint-Luc</strong>. Tous droits réservés.
        </div>
        <div className="text-center md:text-right">
          <span className="rounded-md bg-gray-100 px-3 py-1 text-xs">Version 1.0.0</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;