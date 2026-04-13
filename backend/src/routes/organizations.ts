import express, { Request, Response } from 'express';
import { Organization, CreateOrganizationData, UpdateOrganizationData } from '../models/Organization';

const router = express.Router();

const organizations: Organization[] = [];

router.get('/', (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    let filteredOrgs = organizations;
    
    if (search) {
      filteredOrgs = organizations.filter(org => 
        org.name.toLowerCase().includes((search as string).toLowerCase()) ||
        org.description.toLowerCase().includes((search as string).toLowerCase())
      );
    }
    
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    
    const paginatedOrgs = filteredOrgs.slice(startIndex, endIndex);
    
    res.json({
      organizations: paginatedOrgs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: filteredOrgs.length,
        pages: Math.ceil(filteredOrgs.length / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des organisations' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const organization = organizations.find(org => org.id === req.params.id);
    
    if (!organization) {
      return res.status(404).json({ error: 'Organisation non trouvée' });
    }
    
    res.json(organization);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'organisation' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const data: CreateOrganizationData = req.body;
    
    const existingOrg = organizations.find(org => org.email === data.email);
    if (existingOrg) {
      return res.status(400).json({ error: 'Une organisation avec cet email existe déjà' });
    }
    
    const newOrganization: Organization = {
      id: generateId(),
      ...data,
      subscription_plan: 'free',
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    organizations.push(newOrganization);
    
    res.status(201).json(newOrganization);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de l\'organisation' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const index = organizations.findIndex(org => org.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Organisation non trouvée' });
    }
    
    const updateData: UpdateOrganizationData = req.body;
    
    organizations[index] = {
      ...organizations[index],
      ...updateData,
      updated_at: new Date()
    };
    
    res.json(organizations[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'organisation' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const index = organizations.findIndex(org => org.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Organisation non trouvée' });
    }
    
    organizations.splice(index, 1);
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'organisation' });
  }
});

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default router;
