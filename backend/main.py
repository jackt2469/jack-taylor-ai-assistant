# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://purple-plant-03e46ec10.3.azurestaticapps.net",
        "https://jacktaylor.app",
        "https://www.jacktaylor.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
