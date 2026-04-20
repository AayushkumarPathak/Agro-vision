from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.detection_routes import router as detection_router

app = FastAPI(
    title="Disease Detection Service",
    version="1.0.0",
    description="CNN-based disease detection microservice"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(detection_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
