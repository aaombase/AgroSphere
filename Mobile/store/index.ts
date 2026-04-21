import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

// Import API services
import { baseApi } from "./services/baseApi";
import { iotApi } from "./services/iotApi";
import { terraVitalsApi } from "./services/terraVitalsApi";
import { iotIntegrationApi } from "./services/iotIntegrationApi";

// Import slices (to be created)
// import authReducer from './slices/authSlice';
// import farmReducer from './slices/farmSlice';
// import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    // Add the API reducers
    [baseApi.reducerPath]: baseApi.reducer,
    [iotApi.reducerPath]: iotApi.reducer,
    [terraVitalsApi.reducerPath]: terraVitalsApi.reducer,
    [iotIntegrationApi.reducerPath]: iotIntegrationApi.reducer,

    // Add slice reducers
    // auth: authReducer,
    // farm: farmReducer,
    // ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(baseApi.middleware)
      .concat(iotApi.middleware)
      .concat(terraVitalsApi.middleware)
      .concat(iotIntegrationApi.middleware),
});

// Setup listeners for refetchOnFocus/refetchOnReconnect
setupListeners(store.dispatch);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
