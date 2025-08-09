from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Dict, Any, Optional
import json
import asyncio
from pydantic import BaseModel
import os

from chunking.text_chunker import TextChunker
from chunking.strategy_recommender import StrategyRecommender
from utils.file_processor import FileProcessor
from utils.document_analyzer import DocumentAnalyzer

app = FastAPI(title="Visual Chunking Platform", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
text_chunker = TextChunker()
strategy_recommender = StrategyRecommender()
file_processor = FileProcessor()
document_analyzer = DocumentAnalyzer()

class ChunkingRequest(BaseModel):
    text: str
    strategy: str
    params: Dict[str, Any]

class CompareStrategiesRequest(BaseModel):
    text: str
    strategies: List[Dict[str, Any]]

class RecommendationRequest(BaseModel):
    text: str
    document_type: Optional[str] = None
    use_case: Optional[str] = "general"

@app.get("/")
async def root():
    return {"message": "Visual Chunking Platform API"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload and process a document file"""
    try:
        # Process the uploaded file
        content = await file_processor.process_file(file)
        
        # Analyze document properties
        analysis = document_analyzer.analyze(content, file.filename)
        
        return {
            "content": content,
            "analysis": analysis,
            "filename": file.filename,
            "content_type": file.content_type
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/chunk")
async def chunk_text(request: ChunkingRequest):
    """Chunk text using specified strategy and parameters"""
    try:
        chunks = text_chunker.chunk(
            text=request.text,
            strategy=request.strategy,
            **request.params
        )
        
        # Calculate chunk statistics
        stats = text_chunker.calculate_stats(chunks, request.text)
        
        return {
            "chunks": chunks,
            "stats": stats,
            "strategy": request.strategy,
            "params": request.params
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/compare")
async def compare_strategies(request: CompareStrategiesRequest):
    """Compare multiple chunking strategies on the same text"""
    try:
        results = []
        
        for strategy_config in request.strategies:
            strategy = strategy_config["strategy"]
            params = strategy_config.get("params", {})
            
            chunks = text_chunker.chunk(
                text=request.text,
                strategy=strategy,
                **params
            )
            
            stats = text_chunker.calculate_stats(chunks, request.text)
            
            results.append({
                "strategy": strategy,
                "params": params,
                "chunks": chunks,
                "stats": stats
            })
        
        return {"comparisons": results}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/recommend")
async def recommend_strategy(request: RecommendationRequest):
    """Get ML-driven chunking strategy recommendation"""
    try:
        # Analyze document properties
        analysis = document_analyzer.analyze(request.text)
        
        # Get recommendation
        recommendation = strategy_recommender.recommend(
            text=request.text,
            document_type=request.document_type,
            use_case=request.use_case,
            analysis=analysis
        )
        
        return {
            "recommendation": recommendation,
            "analysis": analysis,
            "confidence": recommendation.get("confidence", 0.8)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/strategies")
async def get_available_strategies():
    """Get list of available chunking strategies"""
    return {
        "strategies": text_chunker.get_available_strategies()
    }

@app.post("/export")
async def export_chunks(
    chunks: List[str] = Form(...),
    format_type: str = Form("json"),
    metadata: Optional[str] = Form(None)
):
    """Export chunks in specified format"""
    try:
        chunks_list = json.loads(chunks) if isinstance(chunks, str) else chunks
        metadata_dict = json.loads(metadata) if metadata else {}
        
        if format_type == "json":
            export_data = {
                "chunks": chunks_list,
                "metadata": metadata_dict,
                "total_chunks": len(chunks_list)
            }
            return JSONResponse(content=export_data)
        
        elif format_type == "csv":
            import pandas as pd
            import io
            
            df = pd.DataFrame({
                "chunk_id": range(len(chunks_list)),
                "content": chunks_list,
                "length": [len(chunk) for chunk in chunks_list]
            })
            
            output = io.StringIO()
            df.to_csv(output, index=False)
            
            return JSONResponse(content={"csv_data": output.getvalue()})
        
        else:
            raise HTTPException(status_code=400, detail="Unsupported format")
            
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
