import React, { useState } from 'react';
import { Plus, Download, TrendingUp, TrendingDown, Landmark, Loader } from 'lucide-react';
import { Transaction, Member } from '../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import CaisseReportModal from './CaisseReportModal';

interface CaisseSectionProps {
  transactions: Transaction[];
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'created_at'>) => void;
  members: Member[];
  isLoading: boolean;
}

const CaisseSection: React.FC<CaisseSectionProps> = ({ 
  transactions, 
  onAddTransaction,
  members,
  isLoading
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'entree' as 'entree' | 'sortie',
    category: 'cotisation' as 'cotisation' | 'depot' | 'depense',
    amount: '',
    description: '',
    memberName: ''
  });

  const totalEntrees = transactions
    .filter(t => t.type === 'entree')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSorties = transactions
    .filter(t => t.type === 'sortie')
    .reduce((sum, t) => sum + t.amount, 0);

  const solde = totalEntrees - totalSorties;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount && formData.description) {
      onAddTransaction({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      setFormData({
        date: new Date().toISOString().split('T')[0],
        type: 'entree',
        category: 'cotisation',
        amount: '',
        description: '',
        memberName: ''
      });
      setShowAddForm(false);
    }
  };

  const getTransactionIcon = (transaction: Transaction) => {
    if (transaction.type === 'entree') {
      return <TrendingUp className="w-4 h-4 text-green-600" />;
    }
    return <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  const getTransactionColor = (transaction: Transaction) => {
    return transaction.type === 'entree' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Statistiques de la caisse */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Entrées</p>
              <p className="text-2xl font-bold text-green-700">{totalEntrees.toLocaleString()} MRU</p>
            </div>
            <div className="bg-green-500 p-3 rounded-lg text-white">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Sorties</p>
              <p className="text-2xl font-bold text-red-700">{totalSorties.toLocaleString()} MRU</p>
            </div>
            <div className="bg-red-500 p-3 rounded-lg text-white">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className={`${solde >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'} rounded-lg p-4 border`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Solde Caisse</p>
              <p className={`text-2xl font-bold ${solde >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                {solde.toLocaleString()} MRU
              </p>
            </div>
            <div className={`${solde >= 0 ? 'bg-blue-500' : 'bg-orange-500'} p-3 rounded-lg text-white`}>
              <Landmark className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Transaction
        </button>
        
        <button 
          onClick={() => setShowReportModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Rapport Comptable
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {showAddForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Nouvelle Transaction</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as 'entree' | 'sortie'})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="entree">Entrée</option>
                  <option value="sortie">Sortie</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="cotisation">Cotisation</option>
                  <option value="depot">Dépôt</option>
                  <option value="depense">Dépense</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Montant (MRU)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Description de la transaction"
                required
              />
            </div>

            {formData.category === 'cotisation' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Membre (optionnel)</label>
                <select
                  value={formData.memberName}
                  onChange={(e) => setFormData({...formData, memberName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner un membre</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.nom}>
                      {member.nom}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Ajouter
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des transactions */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Historique des Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Catégorie</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Description</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Membre</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700 text-sm">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    <div className="flex justify-center items-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      Chargement...
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    Aucune transaction. Connectez Supabase et ajoutez des données.
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {format(new Date(transaction.date), 'dd/MM/yyyy', { locale: fr })}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <div className="flex items-center gap-2">
                        {getTransactionIcon(transaction)}
                        <span className={getTransactionColor(transaction)}>
                          {transaction.type === 'entree' ? 'Entrée' : 'Sortie'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900 capitalize">
                      {transaction.category}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {transaction.description}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {transaction.memberName || '-'}
                    </td>
                    <td className={`py-3 px-4 text-sm text-right font-medium ${getTransactionColor(transaction)}`}>
                      {transaction.type === 'entree' ? '+' : '-'}{transaction.amount.toLocaleString()} MRU
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CaisseReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        transactions={transactions}
      />
    </div>
  );
};

export default CaisseSection;
