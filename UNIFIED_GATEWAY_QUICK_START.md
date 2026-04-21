# Unified Gateway Quick Start

## Start the Service

```bash
python unified_api_gateway.py
```

The gateway runs on `http://localhost:9000`.

## Verify It Is Running

- Open `http://localhost:9000/docs`
- Open `http://localhost:9000/health` if that endpoint is enabled in your local setup

## Common Use Cases

- Route mobile and backend requests through one FastAPI entry point
- Aggregate data from multiple AgroSphere services
- Inspect request and response shapes through the Swagger UI

## Next Steps

1. Start the gateway
2. Open the API docs
3. Try live requests from Swagger
4. Integrate the gateway with the rest of the stack

## Support

- Full documentation: `UNIFIED_API_GATEWAY.md`
- Main docs URL: `http://localhost:9000/docs`
