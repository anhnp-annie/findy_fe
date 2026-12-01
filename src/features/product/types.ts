export enum EProductStatus {
  Active = 'active',
  Draft = 'draft',
}

export interface IProduct {
  id: string;
  name: string;
  price: number;
  status: EProductStatus;
  createdAt: string;
}

export interface IProductFilter {
  page: number;
  q: string;
}

export interface IPaginatedResponse<TItem> {
  items: TItem[];
  page: number;
  pageSize: number;
  total: number;
}

export type TProductViewMode = 'grid' | 'list';
