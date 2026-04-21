# 📱 React Native Integration Guide

Complete guide for integrating Climate Resilience Service with your React Native app.

---

## 🎯 Overview

The Climate Resilience Service provides a REST API that your React Native app can call to:
1. Calculate farm climate resilience scores
2. Get actionable recommendations
3. Identify risk factors
4. Run climate stress tests

---

## 📡 API Configuration

### 1. Set Base URL

```javascript
// config/api.js
const API_CONFIG = {
  RESILIENCE_SERVICE: 'http://your-server:8001',
  // For local testing with Android emulator
  // RESILIENCE_SERVICE: 'http://10.0.2.2:8001',
  // For local testing with iOS simulator
  // RESILIENCE_SERVICE: 'http:/