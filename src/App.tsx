import React, { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import Header from './components/Header';
import ActionButtons from './components/ActionButtons';
import YearSelector from './components/YearSelector';
import ContributionsTable from './components/ContributionsTable';
import AddContributionModal from './components/AddContributionModal';
import CaisseSection from './components/CaisseSection';
import StatsSection from './components/StatsSection';
import { Member, Transaction, ExcelImportData } from './types';
import { supabase, isSupabaseConnected } from './lib/supabase';

function App() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'cotisations' | 'caisse'>('cotisations');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!isSupabaseConnected || !supabase) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    toast.loading('Chargement des données depuis Supabase...');

    const { data: membersData, error: membersError } = await supabase.from('members').select('*');
    if (membersError) {
      toast.error('Erreur: Impossible de charger les membres.');
      console.error('Supabase error members:', membersError);
    } else {
      const processedMembers = membersData.map((m: any) => ({
        ...m,
        cotisations: m.cotisations || {},
        total: Object.values(m.cotisations || {}).filter((c: any) => c.paid).length,
        totalAmount: Object.values(m.cotisations || {}).reduce((sum: number, c: any) => sum + (c.paid ? (c.amount || 0) : 0), 0),
      }));
      setMembers(processedMembers);
    }

    const { data: transactionsData, error: transactionsError } = await supabase.from('transactions').select('*').order('date', { ascending: false });
    if (transactionsError) {
      toast.error('Erreur: Impossible de charger les transactions.');
      console.error('Supabase error transactions:', transactionsError);
    } else {
      setTransactions(transactionsData);
    }

    toast.dismiss();
    setIsLoading(false);
    if (!membersError && !transactionsError) {
      toast.success('Données chargées avec succès !');
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConnected) {
      fetchData();
    } else {
      toast.error("Supabase n'est pas connecté. Veuillez suivre les instructions.", { duration: 8000 });
      setIsLoading(false);
    }
  }, [fetchData]);

  const handleAddContribution = async (memberName: string, role: string, selectedMonths: number[], amount: number) => {
    if (!isSupabaseConnected || !supabase) return toast.error("Opération impossible. Supabase n'est pas connecté.");
    
    const existingMember = members.find(m => m.nom === memberName);
    let updatedCotisations = existingMember ? { ...existingMember.cotisations } : {};

    selectedMonths.forEach(month => {
      updatedCotisations[month] = { paid: true, amount, date: new Date().toISOString() };
    });

    if (existingMember) {
      const { error } = await supabase.from('members').update({ cotisations: updatedCotisations }).eq('id', existingMember.id);
      if (error) return toast.error("Erreur lors de la mise à jour du membre.");
    } else {
      const { data, error } = await supabase.from('members').insert({ nom: memberName, role, cotisations: updatedCotisations }).select().single();
      if (error || !data) return toast.error("Erreur lors de l'ajout du nouveau membre.");
    }

    const newTransactions = selectedMonths.map(month => ({
      date: new Date().toISOString().split('T')[0],
      type: 'entree' as 'entree',
      category: 'cotisation' as 'cotisation',
      amount,
      description: `Cotisation mois ${month} - ${memberName}`,
      memberName,
    }));

    const { error: transacError } = await supabase.from('transactions').insert(newTransactions);
    if (transacError) toast.error("Erreur lors de l'ajout des transactions.");

    toast.success('Contribution ajoutée !');
    fetchData();
  };

  const handleImportExcel = async (data: ExcelImportData[]) => {
    if (!isSupabaseConnected || !supabase) return toast.error("Opération impossible. Supabase n'est pas connecté.");
    
    toast.loading('Importation en cours...');
    const membersToUpsert = data.map(d => ({
        nom: d.nom,
        role: d.role,
        cotisations: Object.fromEntries(
            Object.entries(d).filter(([key]) => !['nom', 'role', 'amount'].includes(key) && d[key as keyof ExcelImportData])
                .map(([key], index) => [index + 1, { paid: true, amount: d.amount || 500, date: new Date().toISOString() }])
        )
    }));

    const { error } = await supabase.from('members').upsert(membersToUpsert, { onConflict: 'nom' });
    toast.dismiss();
    if (error) {
        toast.error("Erreur lors de l'importation.");
        console.error(error);
    } else {
        toast.success(`${data.length} membres importés/mis à jour.`);
        fetchData();
    }
  };

  const handleToggleContribution = async (memberId: string, month: number) => {
    if (!isSupabaseConnected || !supabase) return toast.error("Opération impossible. Supabase n'est pas connecté.");
    
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    const currentCotisation = member.cotisations[month];
    const newPaidStatus = !currentCotisation?.paid;
    const amount = newPaidStatus ? (currentCotisation?.amount || 500) : 0;

    const updatedCotisations = { ...member.cotisations, [month]: { ...currentCotisation, paid: newPaidStatus, amount } };

    const { error } = await supabase.from('members').update({ cotisations: updatedCotisations }).eq('id', memberId);
    if (error) return toast.error("Erreur de mise à jour.");
    
    toast.success('Cotisation mise à jour.');
    fetchData();
  };

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id' | 'created_at'>) => {
    if (!isSupabaseConnected || !supabase) return toast.error("Opération impossible. Supabase n'est pas connecté.");
    
    const { error } = await supabase.from('transactions').insert({ ...transaction });
    if (error) {
      toast.error("Erreur lors de l'ajout de la transaction.");
    } else {
      toast.success('Transaction ajoutée !');
      fetchData();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Toaster position="top-right" />
      
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <Header />
        
        <div className="flex border-b border-gray-200 mb-6">
          <button onClick={() => setActiveTab('cotisations')} className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'cotisations' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            Gestion des Cotisations
          </button>
          <button onClick={() => setActiveTab('caisse')} className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'caisse' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            Caisse Comptable
          </button>
        </div>

        {activeTab === 'cotisations' && (
          <>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <ActionButtons onAddContribution={() => setIsAddModalOpen(true)} onImportExcel={handleImportExcel} members={members} year={selectedYear} />
              <YearSelector selectedYear={selectedYear} onYearChange={setSelectedYear} />
            </div>
            <StatsSection members={members} />
            <ContributionsTable members={members} onToggleContribution={handleToggleContribution} isLoading={isLoading} />
            <AddContributionModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAddContribution={handleAddContribution} existingMembers={members} />
          </>
        )}

        {activeTab === 'caisse' && (
          <CaisseSection transactions={transactions} onAddTransaction={handleAddTransaction} members={members} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
}

export default App;
