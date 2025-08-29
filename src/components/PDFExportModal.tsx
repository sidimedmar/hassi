import React, { useState } from 'react';
import { X, Download, FileText, BarChart3, Users, UserCheck, UserX } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { shape as shapeArabic } from 'arabic-shaper-ts';
import { Member } from '../types';
import toast from 'react-hot-toast';
import { amiriFont } from '../lib/AmiriFont';

interface PDFExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: Member[];
  year: number;
}

const PDFExportModal: React.FC<PDFExportModalProps> = ({
  isOpen,
  onClose,
  members,
  year,
}) => {
  const [language, setLanguage] = useState<'fr' | 'ar'>('fr');
  const [includeStats, setIncludeStats] = useState(true);
  const [memberFilter, setMemberFilter] = useState<'tous' | 'cotisants' | 'non-cotisants'>('tous');
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    toast.loading('Génération du PDF en cours...');
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      pdf.addFileToVFS("Amiri-Regular.ttf", amiriFont);
      pdf.addFont("Amiri-Regular.ttf", "Amiri", "normal");
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 20;

      const filteredMembers = members.filter(member => {
        if (memberFilter === 'cotisants') return member.total > 0;
        if (memberFilter === 'non-cotisants') return member.total === 0 || !member.total;
        return true;
      });

      if (language === 'ar') {
        pdf.setFont('Amiri', 'normal');
        pdf.setR2L(true);

        const shapeText = (text: string) => shapeArabic(text);

        pdf.setFontSize(18);
        pdf.text(shapeText('تنسيقية حاسي البكاي'), pageWidth - 20, yPosition, { align: 'right' });
        yPosition += 10;
        pdf.setFontSize(14);
        pdf.text(shapeText(`تقرير الاشتراكات لسنة ${year}`), pageWidth - 20, yPosition, { align: 'right' });
        yPosition += 7;
        pdf.setFontSize(10);
        pdf.text(shapeText(`تاريخ الإنشاء: ${new Date().toLocaleDateString('fr-CA')}`), pageWidth - 20, yPosition, { align: 'right' });
        yPosition += 15;

        if (includeStats) {
            const totalMembers = filteredMembers.length;
            const membersWithCotisations = filteredMembers.filter(m => m.total > 0).length;
            const cotisantPercentage = totalMembers > 0 ? (membersWithCotisations / totalMembers) * 100 : 0;
            const totalAmount = filteredMembers.reduce((sum, m) => sum + (m.totalAmount || 0), 0);

            pdf.setFontSize(12);
            pdf.text(shapeText('الإحصائيات العامة'), pageWidth - 20, yPosition, { align: 'right' });
            yPosition += 8;
            pdf.setFontSize(10);
            pdf.text(shapeText(`إجمالي الأعضاء: ${totalMembers}`), pageWidth - 25, yPosition, { align: 'right' });
            yPosition += 6;
            pdf.text(shapeText(`الأعضاء المساهمون: ${membersWithCotisations} (${cotisantPercentage.toFixed(1)}%)`), pageWidth - 25, yPosition, { align: 'right' });
            yPosition += 6;
            pdf.text(shapeText(`الأعضاء غير المساهمين: ${totalMembers - membersWithCotisations} (${(100 - cotisantPercentage).toFixed(1)}%)`), pageWidth - 25, yPosition, { align: 'right' });
            yPosition += 6;
            pdf.text(shapeText(`المبلغ الإجمالي المجمع: ${totalAmount.toLocaleString('ar-EG')} أوقية`), pageWidth - 25, yPosition, { align: 'right' });
            yPosition += 15;
        }

        const head = [['المبلغ (أوقية)', 'إجمالي الشهور', 'الدور', 'الاسم']].map(row => row.map(shapeText));
        const body = filteredMembers.map(m => [
            (m.totalAmount || 0).toLocaleString('ar-EG'),
            (m.total || 0).toLocaleString('ar-EG'),
            shapeText(m.role),
            shapeText(m.nom)
        ]);

        autoTable(pdf, {
          startY: yPosition,
          head: head,
          body: body,
          theme: 'grid',
          headStyles: { font: 'Amiri', halign: 'right', fillColor: [230, 230, 230], textColor: 0 },
          bodyStyles: { font: 'Amiri', halign: 'right' },
          margin: { left: 20, right: 20 },
        });

      } else { // French
        pdf.setFont('helvetica', 'normal');
        pdf.setR2L(false);

        pdf.setFontSize(16);
        pdf.setFont("helvetica", "bold");
        pdf.text('Coordination Hassi El Bekay', pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 8;
        pdf.setFontSize(14);
        pdf.text(`Rapport des Cotisations ${year}`, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 10;
        
        if (includeStats) {
            const totalMembers = filteredMembers.length;
            const membersWithCotisations = filteredMembers.filter(m => m.total > 0).length;
            const cotisantPercentage = totalMembers > 0 ? (membersWithCotisations / totalMembers) * 100 : 0;
            const totalAmount = filteredMembers.reduce((sum, m) => sum + (m.totalAmount || 0), 0);
            pdf.setFontSize(10);
            pdf.text(`Total Membres: ${totalMembers}`, 20, yPosition);
            pdf.text(`Cotisants: ${membersWithCotisations} (${cotisantPercentage.toFixed(1)}%)`, 20, yPosition + 5);
            pdf.text(`Non-cotisants: ${totalMembers - membersWithCotisations} (${(100 - cotisantPercentage).toFixed(1)}%)`, 20, yPosition + 10);
            pdf.text(`Montant Total: ${totalAmount.toLocaleString()} MRU`, 20, yPosition + 15);
            yPosition += 25;
        }

        autoTable(pdf, {
          startY: yPosition,
          head: [['Nom', 'Rôle', 'Total Mois', 'Montant (MRU)']],
          body: filteredMembers.map(m => [
            m.nom,
            m.role,
            m.total || 0,
            (m.totalAmount || 0).toLocaleString()
          ]),
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185], textColor: 255 },
          margin: { left: 20, right: 20 },
        });
      }

      const fileName = language === 'fr' 
        ? `rapport_cotisations_${year}_${memberFilter}.pdf`
        : `تقرير_الاشتراكات_${year}_${memberFilter}.pdf`;
      
      pdf.save(fileName);
      toast.dismiss();
      toast.success('PDF généré avec succès!');
      
    } catch (error) {
      console.error('Erreur génération PDF:', error);
      toast.dismiss();
      toast.error('Erreur lors de la génération du PDF');
    }
    
    setIsGenerating(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Options d'Export PDF</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Langue du rapport</label>
            <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setLanguage('fr')} className={`p-3 border rounded-lg text-center ${language === 'fr' ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>Français</button>
                <button onClick={() => setLanguage('ar')} className={`p-3 border rounded-lg text-center font-amiri ${language === 'ar' ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>العربية</button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filtrer les membres</label>
            <div className="space-y-2">
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${memberFilter === 'tous' ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>
                    <input type="radio" name="memberFilter" value="tous" checked={memberFilter === 'tous'} onChange={(e) => setMemberFilter(e.target.value as any)} className="mr-3" />
                    <Users className="w-5 h-5 mr-2 text-gray-600"/> Tous les membres
                </label>
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${memberFilter === 'cotisants' ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>
                    <input type="radio" name="memberFilter" value="cotisants" checked={memberFilter === 'cotisants'} onChange={(e) => setMemberFilter(e.target.value as any)} className="mr-3" />
                    <UserCheck className="w-5 h-5 mr-2 text-green-600"/> Cotisants uniquement
                </label>
                <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${memberFilter === 'non-cotisants' ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}>
                    <input type="radio" name="memberFilter" value="non-cotisants" checked={memberFilter === 'non-cotisants'} onChange={(e) => setMemberFilter(e.target.value as any)} className="mr-3" />
                    <UserX className="w-5 h-5 mr-2 text-red-600"/> Non-cotisants uniquement
                </label>
            </div>
          </div>

          <div>
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input type="checkbox" checked={includeStats} onChange={(e) => setIncludeStats(e.target.checked)} className="mr-3" />
                <BarChart3 className="w-5 h-5 mr-2 text-blue-500" /> Inclure les statistiques
            </label>
          </div>
        </div>
        
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Annuler</button>
          <button onClick={generatePDF} disabled={isGenerating} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400">
            {isGenerating ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Génération...</>
            ) : (
              <><Download className="w-4 h-4" />Générer PDF</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFExportModal;
