import express, { Request, Response } from 'express';

const router = express.Router();

interface Donation {
  id: string;
  organization_id: string;
  project_id?: string;
  donor_name?: string;
  donor_email?: string;
  donor_phone?: string;
  amount: number;
  currency: string;
  type: 'one_time' | 'monthly' | 'annual';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method: 'card' | 'bank_transfer' | 'check' | 'cash' | 'paypal';
  payment_reference?: string;
  message?: string;
  is_anonymous: boolean;
  donation_date: Date;
  created_at: Date;
  updated_at: Date;
}

const donations: Donation[] = [];

router.get('/', (req: Request, res: Response) => {
  try {
    const { organization_id, project_id, page = 1, limit = 10, status, type, start_date, end_date } = req.query;
    
    let filteredDonations = donations;
    
    if (organization_id) {
      filteredDonations = filteredDonations.filter(donation => donation.organization_id === organization_id);
    }
    
    if (project_id) {
      filteredDonations = filteredDonations.filter(donation => donation.project_id === project_id);
    }
    
    if (status) {
      filteredDonations = filteredDonations.filter(donation => donation.status === status);
    }
    
    if (type) {
      filteredDonations = filteredDonations.filter(donation => donation.type === type);
    }
    
    if (start_date) {
      const startDate = new Date(start_date as string);
      filteredDonations = filteredDonations.filter(donation => donation.donation_date >= startDate);
    }
    
    if (end_date) {
      const endDate = new Date(end_date as string);
      filteredDonations = filteredDonations.filter(donation => donation.donation_date <= endDate);
    }
    
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    
    const paginatedDonations = filteredDonations.slice(startIndex, endIndex);
    
    res.json({
      donations: paginatedDonations,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: filteredDonations.length,
        pages: Math.ceil(filteredDonations.length / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des dons' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const donation = donations.find(d => d.id === req.params.id);
    
    if (!donation) {
      return res.status(404).json({ error: 'Don non trouvé' });
    }
    
    res.json(donation);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du don' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const donationData = req.body;
    
    const newDonation: Donation = {
      id: generateId(),
      ...donationData,
      status: 'pending',
      donation_date: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };
    
    donations.push(newDonation);
    
    res.status(201).json(newDonation);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du don' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const index = donations.findIndex(d => d.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Don non trouvé' });
    }
    
    donations[index] = {
      ...donations[index],
      ...req.body,
      updated_at: new Date()
    };
    
    res.json(donations[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du don' });
  }
});

router.get('/stats/summary', (req: Request, res: Response) => {
  try {
    const { organization_id, project_id } = req.query;
    
    let filteredDonations = donations;
    
    if (organization_id) {
      filteredDonations = filteredDonations.filter(d => d.organization_id === organization_id);
    }
    
    if (project_id) {
      filteredDonations = filteredDonations.filter(d => d.project_id === project_id);
    }
    
    const completedDonations = filteredDonations.filter(d => d.status === 'completed');
    
    const totalAmount = completedDonations.reduce((sum, d) => sum + d.amount, 0);
    const donationCount = completedDonations.length;
    const averageDonation = donationCount > 0 ? totalAmount / donationCount : 0;
    
    const monthlyDonations = completedDonations.filter(d => d.type === 'monthly').length;
    const oneTimeDonations = completedDonations.filter(d => d.type === 'one_time').length;
    
    res.json({
      total_amount: totalAmount,
      donation_count: donationCount,
      average_donation: averageDonation,
      monthly_donations: monthlyDonations,
      one_time_donations: oneTimeDonations,
      currency: 'EUR'
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default router;
