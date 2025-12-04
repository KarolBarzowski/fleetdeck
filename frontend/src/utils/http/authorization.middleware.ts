import { LocalStorageKeys } from '@enums/localStorage';
import { BaseQueryFn } from '@reduxjs/toolkit/query';
import Axios, { AxiosError, AxiosRequestConfig } from 'axios';

import { authUrl } from './http.utils';

const getToken = (key: LocalStorageKeys) => {
  const token = localStorage.getItem(key);
  return token ? JSON.parse(token) : null;
};

export const axiosBaseQuery =
  ({
    baseUrl,
  }: {
    baseUrl: string;
  }): BaseQueryFn<{
    url: string;
    method: AxiosRequestConfig['method'];
    data?: AxiosRequestConfig['data'];
    params?: AxiosRequestConfig['params'];
    headers?: AxiosRequestConfig['headers'];
  }> =>
  async ({ url, method, data, params, headers }) => {
    try {
      const accessToken = getToken(LocalStorageKeys.ACCESS_TOKEN);

      const result = await Axios({
        url: `${baseUrl}${url}`,
        method,
        data,
        params,
        headers: {
          ...headers,
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return { data: result.data };
    } catch (error) {
      const err = error as AxiosError;

      if (err.response?.status === 401) {
        try {
          const refreshToken = getToken(LocalStorageKeys.REFRESH_TOKEN);

          if (!refreshToken) {
            return { error: { status: 401, data: 'Refresh token not found' } };
          }

          const refreshResponse = await Axios.post(`${authUrl}/renewToken`, {
            refreshToken,
          });

          const newAccessToken = refreshResponse.data.accessToken;

          localStorage.setItem(LocalStorageKeys.ACCESS_TOKEN, JSON.stringify(newAccessToken));

          const retryResult = await Axios({
            url: `${baseUrl}${url}`,
            method,
            data,
            params,
            headers: {
              ...headers,
              Authorization: `Bearer ${newAccessToken}`,
            },
          });

          return { data: retryResult.data };
        } catch (_refreshError) {
          localStorage.removeItem(LocalStorageKeys.ACCESS_TOKEN);
          localStorage.removeItem(LocalStorageKeys.REFRESH_TOKEN);
          return { error: { status: 401, data: 'Unauthorized' } };
        }
      }

      return {
        error: { status: err.response?.status, data: err.response?.data },
      };
    }
  };
