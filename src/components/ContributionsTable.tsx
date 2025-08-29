import React from 'react';
import { MoreHorizontal, Check, X, Loader } from 'lucide-react';
import { Member } from '../types';

interface ContributionsTableProps {
  members: Member[];
  onToggleContribution: (memberId: string, month: number) => void;
  isLoading: boolean;
}

const ContributionsTable: React.FC<ContributionsTableProps> = ({
  members,
  onToggleContribution,
  isLoading,
}) => {
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const renderBody = () => {
    if (isLoading) {
      return (
        <tr>
          <td colSpan={16} className="text-center py-12 text-gray-500">
            <div className="flex justify-center items-center gap-2">
              <Loader className="w-5 h-5 animate-spin" />
              Chargement des données...
            </div>
          </td>
        </tr>
      );
    }

    if (members.length === 0) {
      return (
        <tr>
          <td colSpan={16} className="text-center py-12 text-gray-500">
            <p className="font-medium">Aucun membre trouvé.</p>
            <p className="text-sm">Vérifiez votre connexion à Supabase ou ajoutez une cotisation pour commencer.</p>
          </td>
        </tr>
      );
    }

    return members.map((member) => (
      <tr key={member.id} className="hover:bg-gray-50 transition-colors">
        <td className="py-3 px-4 text-sm text-gray-900 font-medium whitespace-nowrap">
          {member.nom}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600 whitespace-nowrap">
          {member.role}
        </td>
        {months.map((month) => (
          <td key={month} className="py-3 px-2 text-center">
            <button
              onClick={() => onToggleContribution(member.id, month)}
              className="w-6 h-6 rounded-full flex items-center justify-center transition-colors hover:scale-110 transform"
              title={member.cotisations[month]?.paid ? `Cotisé: ${member.cotisations[month]?.amount || 0} MRU` : 'Non cotisé'}
            >
              {member.cotisations[month]?.paid ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <X className="w-4 h-4 text-red-400" />
              )}
            </button>
          </td>
        ))}
        <td className="py-3 px-4 text-center text-sm font-medium text-gray-900">
          {member.total}
        </td>
        <td className="py-3 px-4 text-right text-sm font-medium text-green-600 whitespace-nowrap">
          {(member.totalAmount || 0).toLocaleString()} MRU
        </td>
        <td className="py-3 px-4 text-center">
          <button
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4 text-gray-500" />
          </button>
        </td>
      </tr>
    ));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">
                Nom
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">
                Rôle
              </th>
              {months.map((month) => (
                <th key={month} className="text-center py-3 px-2 font-medium text-gray-700 text-sm w-8">
                  {month}
                </th>
              ))}
              <th className="text-center py-3 px-4 font-medium text-gray-700 text-sm">
                Total
              </th>
              <th className="text-right py-3 px-4 font-medium text-gray-700 text-sm">
                Montant
              </th>
              <th className="text-center py-3 px-4 font-medium text-gray-700 text-sm">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {renderBody()}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContributionsTable;
