import React, { useState, useCallback } from 'react';
import { X, Upload, Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { ExcelImportData } from '../types';
import toast from 'react-hot-toast';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: ExcelImportData[]) => void;
}

const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [importData, setImportData] = useState<ExcelImportData[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFile = (file: File) => {
    if (!file.name.includes('.xlsx') && !file.name.includes('.xls')) {
      toast.error('Veuillez sélectionner un fichier Excel (.xlsx ou .xls)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        // Traiter les données
        const processedData: ExcelImportData[] = [];
        
        // Ignorer la première ligne (en-têtes)
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (row[0] && row[1]) { // Au moins nom et rôle
            const member: ExcelImportData = {
              nom: row[0],
              role: row[1],
              janvier: row[2] === 'OUI' || row[2] === true,
              fevrier: row[3] === 'OUI' || row[3] === true,
              mars: row[4] === 'OUI' || row[4] === true,
              avril: row[5] === 'OUI' || row[5] === true,
              mai: row[6] === 'OUI' || row[6] === true,
              juin: row[7] === 'OUI' || row[7] === true,
              juillet: row[8] === 'OUI' || row[8] === true,
              aout: row[9] === 'OUI' || row[9] === true,
              septembre: row[10] === 'OUI' || row[10] === true,
              octobre: row[11] === 'OUI' || row[11] === true,
              novembre: row[12] === 'OUI' || row[12] === true,
              decembre: row[13] === 'OUI' || row[13] === true,
              amount: row[14] ? Number(row[14]) : 500
            };
            processedData.push(member);
          }
        }

        setImportData(processedData);
        setShowPreview(true);
        toast.success(`${processedData.length} membres trouvés dans le fichier`);
      } catch (error) {
        toast.error('Erreur lors de la lecture du fichier Excel');
        console.error('Erreur Excel:', error);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const downloadTemplate = () => {
    const templateData = [
      ['Nom', 'Role', 'janv', 'fev', 'mars', 'avril', 'mai', 'juin', 'juill', 'aout', 'sept', 'oct', 'nov', 'dec', 'Montant'],
      ['Ahmed Ben Mohamed', 'Président', 'OUI', 'OUI', 'NON', 'OUI', 'NON', 'OUI', 'OUI', 'NON', 'OUI', 'OUI', 'NON', 'OUI', 500],
      ['Fatima El Zahra', 'Secrétaire', 'OUI', 'NON', 'OUI', 'NON', 'OUI', 'OUI', 'NON', 'OUI', 'NON', 'OUI', 'OUI', 'NON', 500],
      ['Mohamed Amine', 'Trésorier', 'NON', 'OUI', 'OUI', 'OUI', 'OUI', 'NON', 'OUI', 'OUI', 'OUI', 'NON', 'OUI', 'OUI', 500]
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cotisations');
    
    // Générer le fichier Excel
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(data, 'modele_cotisations.xlsx');
    
    toast.success('Modèle téléchargé avec succès');
  };

  const handleImport = () => {
    if (importData.length > 0) {
      onImport(importData);
      onClose();
      setImportData([]);
      setShowPreview(false);
      toast.success(`${importData.length} membres importés avec succès`);
    }
  };

  const reset = () => {
    setImportData([]);
    setShowPreview(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Import Excel</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {!showPreview ? (
            <div className="space-y-6">
              {/* Instructions */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Instructions d'import</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>1. Téléchargez le modèle Excel ci-dessous</li>
                  <li>2. Remplissez vos données en respectant le format</li>
                  <li>3. Utilisez "OUI" ou "NON" pour les cotisations mensuelles</li>
                  <li>4. Glissez-déposez votre fichier ou cliquez pour sélectionner</li>
                </ul>
              </div>

              {/* Bouton de téléchargement du modèle */}
              <button
                onClick={downloadTemplate}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="w-5 h-5" />
                Télécharger le modèle Excel
              </button>

              {/* Zone de drop */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Glissez-déposez votre fichier Excel ici
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  ou cliquez pour sélectionner un fichier
                </p>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  className="hidden"
                  id="file-input"
                />
                <label
                  htmlFor="file-input"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Sélectionner un fichier
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Aperçu des données */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">
                    Aperçu des données ({importData.length} membres)
                  </h4>
                  <button
                    onClick={reset}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Changer de fichier
                  </button>
                </div>

                <div className="border border-gray-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Nom</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Rôle</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-700">Mois cotisés</th>
                        <th className="text-right py-2 px-3 font-medium text-gray-700">Montant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {importData.slice(0, 5).map((member, index) => {
                        const monthsCotises = [
                          member.janvier, member.fevrier, member.mars, member.avril,
                          member.mai, member.juin, member.juillet, member.aout,
                          member.septembre, member.octobre, member.novembre, member.decembre
                        ].filter(Boolean).length;

                        return (
                          <tr key={index}>
                            <td className="py-2 px-3 text-gray-900">{member.nom}</td>
                            <td className="py-2 px-3 text-gray-600">{member.role}</td>
                            <td className="py-2 px-2 text-center text-gray-900">{monthsCotises}</td>
                            <td className="py-2 px-3 text-right text-gray-900">
                              {(member.amount || 500).toLocaleString()} MRU
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {importData.length > 5 && (
                    <div className="p-3 text-center text-sm text-gray-500 border-t border-gray-200">
                      ... et {importData.length - 5} autres membres
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Annuler
          </button>
          {showPreview && (
            <button
              onClick={handleImport}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Importer {importData.length} membres
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelImportModal;
