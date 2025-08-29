import React, { useState } from 'react';
import { X, Download, Calendar } from 'lucide-react';
import jsPDF from 'jspdf';
import { Transaction } from '../types';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

interface CaisseReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
}

const CaisseReportModal: React.FC<CaisseReportModalProps> = ({
  isOpen,
  onClose,
  transactions,
}) => {
  const [startDate, setStartDate] = useState(
    format(startOfMonth(new Date()), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(
    format(endOfMonth(new Date()), 'yyyy-MM-dd')
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return isWithinInterval(transactionDate, { start, end });
  });

  const totalEntrees = filteredTransactions
    .filter(t => t.type === 'entree')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSorties = filteredTransactions
    .filter(t => t.type === 'sortie')
    .reduce((sum, t) => sum + t.amount, 0);

  const solde = totalEntrees - totalSorties;

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageHeight = 297;
      const pageWidth = 210;
      let yPosition = 20;

      // En-tête
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text('Coordination Hassi El Bekay', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 8;
      
      pdf.setFontSize(14);
      pdf.text('Rapport de Situation Comptable', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text(`Période: du ${format(new Date(startDate), 'dd/MM/yyyy', { locale: fr })} au ${format(new Date(endDate), 'dd/MM/yyyy', { locale: fr })}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 5;
      pdf.text('Généré le: ' + format(new Date(), 'dd/MM/yyyy à HH:mm', { locale: fr }), pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Résumé financier
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.text('Résumé Financier', 20, yPosition);
      yPosition += 8;

      // Tableau résumé
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      
      // Bordures du tableau
      const tableStartY = yPosition;
      const rowHeight = 6;
      
      pdf.rect(20, tableStartY, 170, rowHeight * 4);
      pdf.line(20, tableStartY + rowHeight, 190, tableStartY + rowHeight);
      pdf.line(20, tableStartY + rowHeight * 2, 190, tableStartY + rowHeight * 2);
      pdf.line(20, tableStartY + rowHeight * 3, 190, tableStartY + rowHeight * 3);
      pdf.line(130, tableStartY, 130, tableStartY + rowHeight * 4);

      // Contenu du tableau
      pdf.text('Total des Entrées', 25, tableStartY + 4);
      pdf.text(`${totalEntrees.toLocaleString()} MRU`, 135, tableStartY + 4);
      
      pdf.text('Total des Sorties', 25, tableStartY + rowHeight + 4);
      pdf.text(`${totalSorties.toLocaleString()} MRU`, 135, tableStartY + rowHeight + 4);
      
      pdf.setFont("helvetica", "bold");
      pdf.text('Solde de la Caisse', 25, tableStartY + rowHeight * 2 + 4);
      pdf.text(`${solde.toLocaleString()} MRU`, 135, tableStartY + rowHeight * 2 + 4);
      
      pdf.setFont("helvetica", "normal");
      pdf.text('Nombre de Transactions', 25, tableStartY + rowHeight * 3 + 4);
      pdf.text(`${filteredTransactions.length}`, 135, tableStartY + rowHeight * 3 + 4);

      yPosition += rowHeight * 4 + 15;

      // Détail des transactions
      if (filteredTransactions.length > 0) {
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.text('Détail des Transactions', 20, yPosition);
        yPosition += 10;

        // En-têtes du tableau
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "bold");
        pdf.text('Date', 20, yPosition);
        pdf.text('Type', 40, yPosition);
        pdf.text('Catégorie', 60, yPosition);
        pdf.text('Description', 85, yPosition);
        pdf.text('Membre', 130, yPosition);
        pdf.text('Montant', 170, yPosition);
        
        yPosition += 2;
        pdf.line(20, yPosition, 190, yPosition);
        yPosition += 5;

        // Transactions
        pdf.setFont("helvetica", "normal");
        
        filteredTransactions.forEach((transaction) => {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = 20;
          }

          const transactionDate = format(new Date(transaction.date), 'dd/MM/yy');
          const typeText = transaction.type === 'entree' ? 'Entrée' : 'Sortie';
          const amountText = `${transaction.type === 'entree' ? '+' : '-'}${transaction.amount.toLocaleString()}`;

          pdf.text(transactionDate, 20, yPosition);
          pdf.text(typeText, 40, yPosition);
          pdf.text(transaction.category, 60, yPosition);
          pdf.text(transaction.description.substring(0, 20), 85, yPosition);
          pdf.text(transaction.memberName?.substring(0, 15) || '-', 130, yPosition);
          pdf.text(amountText, 170, yPosition);
          
          yPosition += 4;
        });
      }

      // Pied de page
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Page ${i} sur ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        pdf.text('Coordination Hassi El Bekay - Rapport Comptable', pageWidth / 2, pageHeight - 5, { align: 'center' });
      }

      // Télécharger
      const fileName = `rapport_comptable_${format(new Date(startDate), 'yyyy-MM')}_${format(new Date(endDate), 'yyyy-MM')}.pdf`;
      pdf.save(fileName);
      
      toast.success('Rapport comptable généré avec succès!');
      
    } catch (error) {
      console.error('Erreur génération rapport:', error);
      toast.error('Erreur lors de la génération du rapport');
    }
    
    setIsGenerating(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Rapport de Situation Comptable</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Sélection de période */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Période du rapport
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Date de début</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Date de fin</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Aperçu */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <Calendar className="w-5 h-5 text-blue-600 mr-2" />
              <span className="font-medium text-blue-900">Aperçu de la période</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Transactions:</div>
                <div className="font-semibold text-gray-900">{filteredTransactions.length}</div>
              </div>
              <div>
                <div className="text-gray-600">Entrées:</div>
                <div className="font-semibold text-green-600">+{totalEntrees.toLocaleString()} MRU</div>
              </div>
              <div>
                <div className="text-gray-600">Sorties:</div>
                <div className="font-semibold text-red-600">-{totalSorties.toLocaleString()} MRU</div>
              </div>
              <div>
                <div className="text-gray-600">Solde:</div>
                <div className={`font-semibold ${solde >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                  {solde.toLocaleString()} MRU
                </div>
              </div>
            </div>
          </div>

          {/* Contenu du rapport */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="font-medium text-gray-900 mb-2">Le rapport inclura:</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Résumé financier de la période</li>
              <li>• Solde de caisse détaillé</li>
              <li>• Liste complète des transactions</li>
              <li>• Répartition par catégories</li>
              <li>• Analyse des flux financiers</li>
            </ul>
          </div>
        </div>
        
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={generateReport}
            disabled={isGenerating || filteredTransactions.length === 0}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Génération...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Générer Rapport
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CaisseReportModal;
