import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

interface OrganizationData {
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

interface UserData {
  email: string;
  password: string;
  confirmPassword: string;
  first_name: string;
  last_name: string;
}

interface RegisterFormData {
  organizationData: OrganizationData;
  userData: UserData;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch('userData.password');

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organizationData: data.organizationData,
          userData: {
            email: data.userData.email,
            password: data.userData.password,
            first_name: data.userData.first_name,
            last_name: data.userData.last_name,
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de l\'inscription');
      }

      login(result);
      toast.success('Inscription réussie !');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-4xl">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
          <div className="h-8 w-8 text-blue-600">EE</div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Créer votre organisation
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Ou{' '}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            connectez-vous à votre compte existant
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-4xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de l'organisation</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="organizationData.name" className="block text-sm font-medium text-gray-700">
                    Nom de l'organisation *
                  </label>
                  <input
                    {...register('organizationData.name', {
                      required: 'Le nom est requis',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organizationData.email" className="block text-sm font-medium text-gray-700">
                    Email de l'organisation *
                  </label>
                  <input
                    {...register('organizationData.email', {
                      required: 'L\'email est requis',
                      pattern: {
                        value: /\S+@\S+\.\S+/,
                        message: 'Email invalide',
                      },
                    })}
                    type="email"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.email.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="organizationData.description" className="block text-sm font-medium text-gray-700">
                    Description *
                  </label>
                  <textarea
                    {...register('organizationData.description', {
                      required: 'La description est requise',
                    })}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.description.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organizationData.phone" className="block text-sm font-medium text-gray-700">
                    Téléphone
                  </label>
                  <input
                    {...register('organizationData.phone')}
                    type="tel"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="organizationData.website" className="block text-sm font-medium text-gray-700">
                    Site web
                  </label>
                  <input
                    {...register('organizationData.website')}
                    type="url"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="organizationData.address" className="block text-sm font-medium text-gray-700">
                    Adresse *
                  </label>
                  <input
                    {...register('organizationData.address', {
                      required: 'L\'adresse est requise',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.address.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organizationData.city" className="block text-sm font-medium text-gray-700">
                    Ville *
                  </label>
                  <input
                    {...register('organizationData.city', {
                      required: 'La ville est requise',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.city.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organizationData.country" className="block text-sm font-medium text-gray-700">
                    Pays *
                  </label>
                  <input
                    {...register('organizationData.country', {
                      required: 'Le pays est requis',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.organizationData?.country && (
                    <p className="mt-1 text-sm text-red-600">{errors.organizationData.country.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organizationData.siret" className="block text-sm font-medium text-gray-700">
                    SIRET
                  </label>
                  <input
                    {...register('organizationData.siret')}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="organizationData.rna_code" className="block text-sm font-medium text-gray-700">
                    Code RNA
                  </label>
                  <input
                    {...register('organizationData.rna_code')}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations de l'administrateur</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="userData.first_name" className="block text-sm font-medium text-gray-700">
                    Prénom *
                  </label>
                  <input
                    {...register('userData.first_name', {
                      required: 'Le prénom est requis',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.userData?.first_name && (
                    <p className="mt-1 text-sm text-red-600">{errors.userData.first_name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="userData.last_name" className="block text-sm font-medium text-gray-700">
                    Nom *
                  </label>
                  <input
                    {...register('userData.last_name', {
                      required: 'Le nom est requis',
                    })}
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.userData?.last_name && (
                    <p className="mt-1 text-sm text-red-600">{errors.userData.last_name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="userData.email" className="block text-sm font-medium text-gray-700">
                    Email *
                  </label>
                  <input
                    {...register('userData.email', {
                      required: 'L\'email est requis',
                      pattern: {
                        value: /\S+@\S+\.\S+/,
                        message: 'Email invalide',
                      },
                    })}
                    type="email"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  {errors.userData?.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.userData.email.message}</p>
                  )}
                </div>

                <div className="relative">
                  <label htmlFor="userData.password" className="block text-sm font-medium text-gray-700">
                    Mot de passe *
                  </label>
                  <input
                    {...register('userData.password', {
                      required: 'Le mot de passe est requis',
                      minLength: {
                        value: 6,
                        message: 'Le mot de passe doit contenir au moins 6 caractères',
                      },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center mt-6"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                  {errors.userData?.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.userData.password.message}</p>
                  )}
                </div>

                <div className="relative">
                  <label htmlFor="userData.confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirmer le mot de passe *
                  </label>
                  <input
                    {...register('userData.confirmPassword', {
                      required: 'La confirmation du mot de passe est requise',
                      validate: (value) => value === password || 'Les mots de passe ne correspondent pas',
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center mt-6"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                  {errors.userData?.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.userData.confirmPassword.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Inscription en cours...' : 'Créer mon organisation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
