import React from 'react';
import { TrendingUp, TrendingDown, Users, DatabaseZap } from 'lucide-react';
import { Member } from '../types';

interface StatsSectionProps {
  members: Member[];
}

const StatsSection: React.FC<StatsSectionProps> = ({ members }) => {
  const totalMembers = members.length;
  const totalCotisations = members.reduce((sum, member) => sum + member.total, 0);
  const totalAmount = members.reduce((sum, member) => sum + (member.totalAmount || 0), 0);
  const membersWithCotisations = members.filter(member => member.total > 0).length;
  const membersWithoutCotisations = totalMembers - membersWithCotisations;
  
  const cotisantPercentage = totalMembers > 0 ? (membersWithCotisations / totalMembers) * 100 : 0;
  const nonCotisantPercentage = 100 - cotisantPercentage;

  const stats = [
    {
      title: 'Total Membres',
      value: totalMembers.toString(),
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Cotisants',
      value: `${membersWithCotisations} (${cotisantPercentage.toFixed(1)}%)`,
      icon: TrendingUp,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Non Cotisants',
      value: `${membersWithoutCotisations} (${nonCotisantPercentage.toFixed(1)}%)`,
      icon: TrendingDown,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700'
    },
    {
      title: 'Montant Total',
      value: `${totalAmount.toLocaleString()} MRU`,
      icon: DatabaseZap,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div key={index} className={`${stat.bgColor} rounded-lg p-4 border border-gray-200`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
              <p className={`text-2xl font-bold ${stat.textColor}`}>{stat.value}</p>
            </div>
            <div className={`${stat.color} p-3 rounded-lg text-white`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSection;
