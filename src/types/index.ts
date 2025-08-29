export interface Member {
  id: string;
  nom: string;
  role: string;
  cotisations: { [month: string]: CotisationData };
  total: number;
  totalAmount: number;
  created_at?: string;
  updated_at?: string;
}

export interface CotisationData {
  paid: boolean;
  amount: number;
  date?: string;
}

export interface ContributionData {
  members: Member[];
  year: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'entree' | 'sortie';
  category: 'cotisation' | 'depot' | 'depense';
  amount: number;
  description: string;
  memberName?: string;
  created_at?: string;
}

export interface CaisseReport {
  totalEntrees: number;
  totalSorties: number;
  solde: number;
  transactions: Transaction[];
  periode: {
    debut: string;
    fin: string;
  };
}

export type Language = 'fr' | 'ar';

export interface ExcelImportData {
  nom: string;
  role: string;
  janvier?: boolean;
  fevrier?: boolean;
  mars?: boolean;
  avril?: boolean;
  mai?: boolean;
  juin?: boolean;
  juillet?: boolean;
  aout?: boolean;
  septembre?: boolean;
  octobre?: boolean;
  novembre?: boolean;
  decembre?: boolean;
  amount?: number;
}
