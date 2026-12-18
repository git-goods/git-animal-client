import {
  buyProduct,
  BuyProductRequest,
  BuyProductResponse,
  changeProduct,
  ChangeProductRequest,
  ChangeProductResponse,
  deleteProduct,
  DeleteProductResponse,
  registerProduct,
  RegisterProductRequest,
  RegisterProductResponse,
} from '@gitanimals/api';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

export const useDeleteProduct = (options?: UseMutationOptions<DeleteProductResponse, unknown, string>) =>
  useMutation({ mutationFn: deleteProduct, ...options });

export const useChangeProductPrice = (
  options?: UseMutationOptions<ChangeProductResponse, unknown, ChangeProductRequest>,
) => useMutation({ mutationFn: changeProduct, ...options });

export const useBuyProduct = (options?: UseMutationOptions<BuyProductResponse, unknown, BuyProductRequest>) =>
  useMutation({ mutationFn: buyProduct, ...options });

export const useRegisterProduct = (
  options?: UseMutationOptions<RegisterProductResponse, unknown, RegisterProductRequest>,
) => useMutation({ mutationFn: registerProduct, ...options });
