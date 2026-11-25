import axios, { AxiosError } from 'axios';
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskStatus,
  UpdateTaskInput,
} from '../types/task';

export class ApiClientError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

interface ApiSuccessResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
}

interface ApiErrorResponse {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function handleApiError(error: unknown): never {
  if (error instanceof ApiClientError) {
    throw error;
  }

  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    const status = axiosErr.response?.status ?? 500;
    const serverError = axiosErr.response?.data?.error;
    const message =
      serverError?.message ||
      axiosErr.message ||
      'Unable to communicate with the task server.';
    const code = serverError?.code || 'REQUEST_FAILED';
    throw new ApiClientError(message, status, code);
  }

  if (error instanceof Error) {
    throw new ApiClientError(error.message, 500, 'UNKNOWN_ERROR');
  }

  throw new ApiClientError('An unexpected error occurred.', 500, 'UNKNOWN_ERROR');
}

function normalizeResponseBody<T>(rawBody: unknown, status = 500): ApiSuccessResponse<T> {
  let parsed: unknown = rawBody;
  if (typeof rawBody === 'string') {
    const trimmed = rawBody.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        throw new ApiClientError(
          'Task server returned malformed JSON.',
          status,
          'INVALID_RESPONSE'
        );
      }
    } else {
      throw new ApiClientError(
        'Task server returned a non-JSON response. Please retry.',
        status,
        'TRANSIENT_HTML_RESPONSE'
      );
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new ApiClientError(
      'Unexpected response format from the task server.',
      status,
      'INVALID_RESPONSE'
    );
  }

  return parsed as ApiSuccessResponse<T>;
}

function assertTaskPayload(rawBody: unknown, status = 500): Task {
  const body = normalizeResponseBody<Task>(rawBody, status);
  const data = body.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !('id' in data)) {
    throw new ApiClientError('Unexpected response format from the task server.', status, 'INVALID_RESPONSE');
  }
  return data as Task;
}

export async function createTask(payload: CreateTaskInput): Promise<Task> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<Task>>('/tasks', payload);
    return assertTaskPayload(response.data, response.status);
  } catch (error) {
    handleApiError(error);
  }
}

export async function getTasks(filters?: TaskFilters): Promise<Task[]> {
  try {
    const params: Record<string, string> = {};

    if (filters?.search && filters.search.trim()) {
      params.search = filters.search.trim();
    }
    if (filters?.category && filters.category !== 'All') {
      params.category = filters.category;
    }
    if (filters?.priority && filters.priority !== 'All') {
      params.priority = filters.priority;
    }
    if (filters?.status && filters.status !== 'All') {
      params.status = filters.status;
    }
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    const response = await apiClient.get<ApiSuccessResponse<Task[]>>('/tasks', { params });
    const body = normalizeResponseBody<Task[]>(response.data, response.status || 500);
    if (!Array.isArray(body.data)) {
      throw new ApiClientError(
        'Unexpected response format from the task server.',
        response.status || 500,
        'INVALID_RESPONSE'
      );
    }
    return body.data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function getTaskById(id: string): Promise<Task> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<Task>>(`/tasks/${encodeURIComponent(id)}`);
    return assertTaskPayload(response.data, response.status);
  } catch (error) {
    handleApiError(error);
  }
}

export async function updateTask(id: string, payload: UpdateTaskInput): Promise<Task> {
  try {
    const response = await apiClient.put<ApiSuccessResponse<Task>>(
      `/tasks/${encodeURIComponent(id)}`,
      payload
    );
    return assertTaskPayload(response.data, response.status);
  } catch (error) {
    handleApiError(error);
  }
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  try {
    const response = await apiClient.patch<ApiSuccessResponse<Task>>(
      `/tasks/${encodeURIComponent(id)}/status`,
      { status }
    );
    return assertTaskPayload(response.data, response.status);
  } catch (error) {
    handleApiError(error);
  }
}

export async function deleteTask(id: string): Promise<Task> {
  try {
    const response = await apiClient.delete<ApiSuccessResponse<Task>>(
      `/tasks/${encodeURIComponent(id)}`
    );
    return assertTaskPayload(response.data, response.status);
  } catch (error) {
    handleApiError(error);
  }
}
