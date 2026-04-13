export interface Organization {
  id: string;
  name: string;
  description: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  siret?: string;
  rna_code?: string;
  logo_url?: string;
  website?: string;
  subscription_plan: 'free' | 'basic' | 'premium' | 'professional';
  status: 'active' | 'inactive' | 'suspended';
  created_at: Date;
  updated_at: Date;
}

export interface CreateOrganizationData {
  name: string;
  description: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  siret?: string;
  rna_code?: string;
  website?: string;
}

export interface UpdateOrganizationData {
  name?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  siret?: string;
  rna_code?: string;
  logo_url?: string;
  website?: string;
  subscription_plan?: 'free' | 'basic' | 'premium' | 'professional';
  status?: 'active' | 'inactive' | 'suspended';
}
