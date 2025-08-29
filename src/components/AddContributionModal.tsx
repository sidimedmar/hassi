import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Member } from '../types';
import toast from 'react-hot-toast';

interface AddContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddContribution: (memberName: string, role: string, selectedMonths: number[], amount: number) => void;
  existingMembers: Member[];
}

const AddContributionModal: React.FC<AddContributionModalProps> = ({ 
  isOpen, 
  onClose, 
  onAddContribution,
  existingMembers 
}) => {
  const [memberName, setMemberName] = useState('');
  const [role, setRole] = useState('');
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);
  const [amount, setAmount] = useState<number>(500);
  const [isNewMember, setIsNewMember] = useState(true);

  const months = [
    { num: 1, name: 'Janvier' },
    { num: 2, name: 'Février' },
    { num: 3, name: 'Mars' },
    { num: 4, name: 'Avril' },
    { num: 5, name: 'Mai' },
    { num: 6, name: 'Juin' },
    { num: 7, name: 'Juillet' },
    { num: 8, name: 'Août' },
    { num: 9, name: 'Septembre' },
    { num: 10, name: 'Octobre' },
    { num: 11, name: 'Novembre' },
    { num: 12, name: 'Décembre' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (memberName.trim() && selectedMonths.length > 0 && amount > 0 && (isNewMember ? role.trim() : true)) {
      const selectedRole = isNewMember ? role : existingMembers.find(m => m.nom === memberName)?.role || '';
      onAddContribution(memberName.trim(), selectedRole, selectedMonths, amount);
      resetForm();
      onClose();
      toast.success(`Cotisations ajoutées pour ${memberName.trim()}`);
    } else {
      toast.error('Veuillez remplir tous les champs requis');
    }
  };

  const resetForm = () => {
    setMemberName('');
    setRole('');
    setSelectedMonths([]);
    setAmount(500);
    setIsNewMember(true);
  };

  const toggleMonth = (month: number) => {
    setSelectedMonths(prev => 
      prev.includes(month) 
        ? prev.filter(m => m !== month)
        : [...prev, month]
    );
  };

  const selectAllMonths = () => {
    setSelectedMonths(months.map(m => m.num));
  };

  const clearAllMonths = () => {
    setSelectedMonths([]);
  };

  const handleMemberSelect = (selectedMemberName: string) => {
    setMemberName(selectedMemberName);
    const member = existingMembers.find(m => m.nom === selectedMemberName);
    if (member) {
      setRole(member.role);
    }
  };

  const totalAmount = selectedMonths.length * amount;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Ajouter des Cotisations</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            {/* Type de membre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de membre
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={isNewMember}
                    onChange={() => setIsNewMember(true)}
                    className="mr-2"
                  />
                  Nouveau membre
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={!isNewMember}
                    onChange={() => setIsNewMember(false)}
                    className="mr-2"
                  />
                  Membre existant
                </label>
              </div>
            </div>

            {/* Sélection du membre */}
            <div>
              <label htmlFor="memberName" className="block text-sm font-medium text-gray-700 mb-1">
                {isNewMember ? 'Nom du nouveau membre' : 'Sélectionner un membre'}
              </label>
              {isNewMember ? (
                <input
                  type="text"
                  id="memberName"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Entrez le nom complet"
                  required
                />
              ) : (
                <select
                  value={memberName}
                  onChange={(e) => handleMemberSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Sélectionnez un membre</option>
                  {existingMembers.map((member) => (
                    <option key={member.id} value={member.nom}>
                      {member.nom} - {member.role}
                    </option>
                  ))}
                </select>
              )}
            </div>
            
            {/* Rôle */}
            {isNewMember && (
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  Rôle
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Sélectionnez un rôle</option>
                  <option value="Président">Président</option>
                  <option value="Vice-Président">Vice-Président</option>
                  <option value="Secrétaire">Secrétaire</option>
                  <option value="Trésorier">Trésorier</option>
                  <option value="Membre">Membre</option>
                  <option value="Conseiller">Conseiller</option>
                </select>
              </div>
            )}

            {/* Montant par mois */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Montant par mois (MRU)
              </label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="500"
                min="0"
                step="50"
                required
              />
            </div>

            {/* Sélection des mois */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Mois de cotisation ({selectedMonths.length} sélectionné{selectedMonths.length > 1 ? 's' : ''})
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={selectAllMonths}
                    className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                  >
                    Tout sélectionner
                  </button>
                  <button
                    type="button"
                    onClick={clearAllMonths}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
                  >
                    Tout désélectionner
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {months.map((month) => (
                  <label
                    key={month.num}
                    className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
                      selectedMonths.includes(month.num)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMonths.includes(month.num)}
                      onChange={() => toggleMonth(month.num)}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="font-medium text-sm">{month.name}</div>
                      <div className="text-xs text-gray-500">Mois {month.num}</div>
                      {selectedMonths.includes(month.num) && (
                        <div className="text-xs font-medium text-blue-600 mt-1">
                          {amount} MRU
                        </div>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Récapitulatif */}
            {selectedMonths.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Récapitulatif</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>Membre: {memberName || 'Non spécifié'}</div>
                  <div>Mois sélectionnés: {selectedMonths.length}</div>
                  <div>Montant par mois: {amount.toLocaleString()} MRU</div>
                  <div className="font-semibold border-t border-blue-200 pt-2 mt-2">
                    Total à payer: {totalAmount.toLocaleString()} MRU
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex gap-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={selectedMonths.length === 0}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Ajouter Cotisations ({totalAmount.toLocaleString()} MRU)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddContributionModal;
