import { CrudService } from './crudService';
import api from './api';

// Auth
export const AuthService = {
  login: async (credentials: any) => {
    const response = await api.post('/login', credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  }
};

// Central Admin Auth
export const CentralAuthService = {
  login: async (credentials: any) => {
    const response = await api.post('/admin/login', credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/admin/logout');
    return response.data;
  }
};

// Tenant Management Service
export const TenantManagerService = {
  getAll: async () => {
    const response = await api.get('/tenants');
    return response.data.data ? response.data.data : response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/tenants', data);
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/tenants/${id}`);
    return response.data.data ? response.data.data : response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/tenants/${id}`);
    return response.data;
  }
};

// CRUD Services
export const UserService = new CrudService('users');
export const RoleService = new CrudService('roles');
export const ProductService = new CrudService('products');
export const PurchaseService = new CrudService('purchases');
export const SupplierService = new CrudService('suppliers');
export const ClientService = new CrudService('clients');
export const SaleService = new CrudService('sales');

export const PermissionService = {
  getAll: async () => {
    const response = await api.get('/permissions');
    return response.data.data ? response.data.data : response.data;
  }
};
