from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.tenant.router import router as tenant_router
from .api.user.router import router as user_router
from .api.workspace.router import router as workspace_router
from .api.workspace_user.router import router as workspace_user_router

app = FastAPI(title="MTA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tenant_router)
app.include_router(user_router)
app.include_router(workspace_router)
app.include_router(workspace_user_router)


@app.get("/")
def root():
    return {"message": "MTA API is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}