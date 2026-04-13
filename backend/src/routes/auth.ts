import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, CreateUserData, LoginData } from '../models/User';
import { Organization } from '../models/Organization';

const router = express.Router();

const users: User[] = [];
const organizations: Organization[] = [];

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { organizationData, userData }: { organizationData: any, userData: CreateUserData } = req.body;

    const existingOrg = organizations.find(org => org.email === organizationData.email);
    if (existingOrg) {
      return res.status(400).json({ error: 'Une organisation avec cet email existe déjà' });
    }

    const existingUser = users.find(user => user.email === userData.email);
    if (existingUser) {
      return res.status(400).json({ error: 'Un utilisateur avec cet email existe déjà' });
    }

    const passwordHash = await bcrypt.hash(userData.password, 12);

    const newOrganization: Organization = {
      id: generateId(),
      ...organizationData,
      subscription_plan: 'free',
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };

    const newUser: User = {
      id: generateId(),
      organization_id: newOrganization.id,
      email: userData.email,
      password_hash: passwordHash,
      first_name: userData.first_name,
      last_name: userData.last_name,
      role: 'admin',
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    };

    organizations.push(newOrganization);
    users.push(newUser);

    const token = jwt.sign(
      { userId: newUser.id, organizationId: newOrganization.id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    const { password_hash, ...userResponse } = newUser;

    res.status(201).json({
      user: userResponse,
      token,
      organization: newOrganization
    });

  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({ error: 'Erreur lors de l\'inscription' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password }: LoginData = req.body;

    const user = users.find(u => u.email === email && u.is_active);
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const organization = organizations.find(org => org.id === user.organization_id);
    if (!organization) {
      return res.status(401).json({ error: 'Organisation non trouvée' });
    }

    user.last_login = new Date();

    const token = jwt.sign(
      { userId: user.id, organizationId: user.organization_id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    const { password_hash, ...userResponse } = user;

    res.json({
      user: userResponse,
      token,
      organization
    });

  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default router;
