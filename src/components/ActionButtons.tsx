import React, { useState } from 'react';
import { Plus, Upload, FileText } from 'lucide-react';
import PDFExportModal from './PDFExportModal';
import ExcelImportModal from './ExcelImportModal';
import { Member, ExcelImportData } from '../types';

interface ActionButtonsProps {
  onAddContribution: () => void;
  onImportExcel: (data: ExcelImportData[]) => void;
  members: Member[];
  year: number;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onAddContribution,
  onImportExcel,
  members,
  year,
}) => {
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onAddContribution}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Ajouter Cotisation
        </button>
        
        <button
          onClick={() => setShowImportModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 text-sm font-medium"
        >
          <Upload className="w-4 h-4" />
          Importer Excel
        </button>
        
        <button
          onClick={() => setShowExportModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 text-sm font-medium"
        >
          <FileText className="w-4 h-4" />
          Exporter PDF
        </button>
      </div>

      <PDFExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        members={members}
        year={year}
      />

      <ExcelImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={onImportExcel}
      />
    </>
  );
};

export default ActionButtons;
