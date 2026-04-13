import express, { Request, Response } from 'express';

const router = express.Router();

interface Project {
  id: string;
  organization_id: string;
  title: string;
  description: string;
  category: 'social' | 'environmental' | 'educational' | 'health' | 'cultural' | 'other';
  status: 'planning' | 'active' | 'completed' | 'suspended' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  start_date?: Date;
  end_date?: Date;
  budget_target?: number;
  current_budget?: number;
  coordinator_id?: string;
  volunteers_count: number;
  beneficiaries_count?: number;
  location?: string;
  tags?: string[];
  images?: string[];
  documents?: string[];
  created_at: Date;
  updated_at: Date;
}

const projects: Project[] = [];

router.get('/', (req: Request, res: Response) => {
  try {
    const { organization_id, page = 1, limit = 10, search, category, status, priority } = req.query;
    
    let filteredProjects = projects;
    
    if (organization_id) {
      filteredProjects = filteredProjects.filter(project => project.organization_id === organization_id);
    }
    
    if (search) {
      filteredProjects = filteredProjects.filter(project =>
        project.title.toLowerCase().includes((search as string).toLowerCase()) ||
        project.description.toLowerCase().includes((search as string).toLowerCase())
      );
    }
    
    if (category) {
      filteredProjects = filteredProjects.filter(project => project.category === category);
    }
    
    if (status) {
      filteredProjects = filteredProjects.filter(project => project.status === status);
    }
    
    if (priority) {
      filteredProjects = filteredProjects.filter(project => project.priority === priority);
    }
    
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    
    const paginatedProjects = filteredProjects.slice(startIndex, endIndex);
    
    res.json({
      projects: paginatedProjects,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: filteredProjects.length,
        pages: Math.ceil(filteredProjects.length / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des projets' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const project = projects.find(p => p.id === req.params.id);
    
    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du projet' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const projectData = req.body;
    
    const newProject: Project = {
      id: generateId(),
      ...projectData,
      volunteers_count: 0,
      current_budget: 0,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    projects.push(newProject);
    
    res.status(201).json(newProject);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du projet' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const index = projects.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }
    
    projects[index] = {
      ...projects[index],
      ...req.body,
      updated_at: new Date()
    };
    
    res.json(projects[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du projet' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const index = projects.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }
    
    projects.splice(index, 1);
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du projet' });
  }
});

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default router;
