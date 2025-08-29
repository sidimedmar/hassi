import React from 'react';
import { Building2 } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
        <Building2 className="w-6 h-6 text-blue-600" />
      </div>
      <h1 className="text-xl font-semibold text-gray-800">
        Coordination Hassi El Bekay - Gestion des Cotisations
      </h1>
    </div>
  );
};

export default Header;
