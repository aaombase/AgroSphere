/**
 * IoT Hardware API
 * RTK Query service for real-time sensor data
 * Uses /api/hardware/* endpoints
 */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:5000/api";

// Types
export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  timestamp: string;
}

export interface SensorHistoryResponse {
  success: boolean;
  data: SensorData[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

// API Definition
export const iotApi = createApi({
  reducerPath: "iotApi",
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ["SensorData", "SensorHistory"],
  endpoints: (builder) => ({
    // Store sensor data (POST /api/hardware/sensor-data)
    storeSensorData: builder.mutation<
      { success: boolean; message: string },
      Partial<SensorData>
    >({
      query: (data) => ({
        url: "/hardware/sensor-data",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SensorData", "SensorHistory"],
    }),

    // Get latest sensor reading (GET /api/hardware/latest)
    getLatestSensorData: builder.query<SensorData, void>({
      query: () => "/hardware/latest",
      providesTags: ["SensorData"],
    }),

    // Get sensor history (GET /api/hardware/history?limit=&page=)
    getSensorHistory: builder.query<
      SensorHistoryResponse,
      { limit?: number; page?: number }
    >({
      query: ({ limit = 50, page = 1 }) =>
        `/hardware/history?limit=${limit}&page=${page}`,
      providesTags: ["SensorHistory"],
    }),
  }),
});

// Export hooks
export const {
  useStoreSensorDataMutation,
  useGetLatestSensorDataQuery,
  useGetSensorHistoryQuery,
} = iotApi;
