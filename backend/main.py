from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import init_db
from routers.research import router as research_router

app = FastAPI(
    title=settings.APP_NAME,
    description="Biomedical multi-omic research platform with NetworkX knowledge graphs and Polygon Amoy provenance.",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup Lifecycle
@app.on_event("startup")
async def on_startup():
    await init_db()

# Health check
@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": "1.0.0",
        "blockchain_network": "Polygon Amoy Testnet (Chain ID 80002)"
    }

# Mount Routers
app.include_router(research_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
