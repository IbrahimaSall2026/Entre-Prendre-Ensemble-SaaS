import React from 'react';

const Donations: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Dons</h1>
        <button className="btn btn-primary">
          Nouveau Don
        </button>
      </div>
      
      <div className="card">
        <div className="card-body">
          <p className="text-gray-500">Page des dons en cours de développement...</p>
        </div>
      </div>
    </div>
  );
};

export default Donations;
