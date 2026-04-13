import React from 'react';
import { 
  UsersIcon, 
  BriefcaseIcon, 
  CurrencyEuroIcon, 
  HandRaisedIcon 
} from '@heroicons/react/24/outline';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

const Dashboard: React.FC = () => {
  const stats = [
    {
      name: 'Total Membres',
      value: '156',
      change: '+12%',
      changeType: 'positive',
      icon: UsersIcon,
    },
    {
      name: 'Projets Actifs',
      value: '12',
      change: '+8%',
      changeType: 'positive',
      icon: BriefcaseIcon,
    },
    {
      name: 'Dons du Mois',
      value: '3 450€',
      change: '+23%',
      changeType: 'positive',
      icon: CurrencyEuroIcon,
    },
    {
      name: 'Bénévoles',
      value: '89',
      change: '+5%',
      changeType: 'positive',
      icon: HandRaisedIcon,
    },
  ];

  const donationData = [
    { month: 'Jan', amount: 3450 },
    { month: 'Fev', amount: 4200 },
    { month: 'Mar', amount: 3800 },
    { month: 'Avr', amount: 5100 },
    { month: 'Mai', amount: 4600 },
    { month: 'Juin', amount: 5200 },
  ];

  const memberGrowth = [
    { month: 'Jan', members: 120 },
    { month: 'Fev', members: 128 },
    { month: 'Mar', members: 135 },
    { month: 'Avr', members: 142 },
    { month: 'Mai', members: 148 },
    { month: 'Juin', members: 156 },
  ];

  const recentActivities = [
    { id: 1, type: 'donation', description: 'Nouveau don de 100€', date: '2024-01-15', time: '14:30' },
    { id: 2, type: 'member', description: 'Nouveau membre inscrit', date: '2024-01-14', time: '10:15' },
    { id: 3, type: 'project', description: 'Projet "Education pour tous" lancé', date: '2024-01-13', time: '09:00' },
    { id: 4, type: 'donation', description: 'Don mensuel de 50€', date: '2024-01-12', time: '16:45' },
    { id: 5, type: 'member', description: 'Bénévole pour projet santé', date: '2024-01-11', time: '11:20' },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'donation':
        return <CurrencyEuroIcon className="h-5 w-5 text-green-500" />;
      case 'member':
        return <UsersIcon className="h-5 w-5 text-blue-500" />;
      case 'project':
        return <BriefcaseIcon className="h-5 w-5 text-purple-500" />;
      default:
        return <UsersIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Tableau de Bord</h1>
        <div className="text-sm text-gray-500">
          Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div
                        className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === 'positive'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution des Dons</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={donationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `${value}€`} />
              <Bar dataKey="amount" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Croissance des Membres</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={memberGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="members" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Activités Récentes</h3>
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivities.map((activity, activityIdx) => (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {activityIdx !== recentActivities.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                          {getActivityIcon(activity.type)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-900">{activity.description}</p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          <time dateTime={activity.date}>{activity.date}</time>
                          <span className="ml-2">{activity.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
