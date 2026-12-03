import axios from 'axios'
import type { Product } from './data'
export const api = axios.create({baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'})
export async function fetchProducts(): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/productos')
  return data
}
