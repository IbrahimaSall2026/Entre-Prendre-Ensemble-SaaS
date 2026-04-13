import express, { Request, Response } from 'express';

const router = express.Router();

interface Member {
  id: string;
  organization_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role: 'president' | 'treasurer' | 'secretary' | 'member' | 'volunteer';
  status: 'active' | 'inactive' | 'resigned';
  join_date: Date;
  birth_date?: Date;
  address?: string;
  city?: string;
  postal_code?: string;
  skills?: string[];
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

const members: Member[] = [];

router.get('/', (req: Request, res: Response) => {
  try {
    const { organization_id, page = 1, limit = 10, search, role, status } = req.query;
    
    let filteredMembers = members;
    
    if (organization_id) {
      filteredMembers = filteredMembers.filter(member => member.organization_id === organization_id);
    }
    
    if (search) {
      filteredMembers = filteredMembers.filter(member =>
        member.first_name.toLowerCase().includes((search as string).toLowerCase()) ||
        member.last_name.toLowerCase().includes((search as string).toLowerCase()) ||
        member.email.toLowerCase().includes((search as string).toLowerCase())
      );
    }
    
    if (role) {
      filteredMembers = filteredMembers.filter(member => member.role === role);
    }
    
    if (status) {
      filteredMembers = filteredMembers.filter(member => member.status === status);
    }
    
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    
    const paginatedMembers = filteredMembers.slice(startIndex, endIndex);
    
    res.json({
      members: paginatedMembers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: filteredMembers.length,
        pages: Math.ceil(filteredMembers.length / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des membres' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const member = members.find(m => m.id === req.params.id);
    
    if (!member) {
      return res.status(404).json({ error: 'Membre non trouvé' });
    }
    
    res.json(member);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du membre' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const memberData = req.body;
    
    const existingMember = members.find(m => m.email === memberData.email && m.organization_id === memberData.organization_id);
    if (existingMember) {
      return res.status(400).json({ error: 'Un membre avec cet email existe déjà dans cette organisation' });
    }
    
    const newMember: Member = {
      id: generateId(),
      ...memberData,
      status: 'active',
      join_date: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };
    
    members.push(newMember);
    
    res.status(201).json(newMember);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du membre' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const index = members.findIndex(m => m.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Membre non trouvé' });
    }
    
    members[index] = {
      ...members[index],
      ...req.body,
      updated_at: new Date()
    };
    
    res.json(members[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du membre' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const index = members.findIndex(m => m.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Membre non trouvé' });
    }
    
    members.splice(index, 1);
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du membre' });
  }
});

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default router;
