#!/usr/bin/env python3
"""
Demo script for Visual Chunking Platform
Shows off the main features with example text
"""

import json
import time
from typing import Dict, Any

def run_demo():
    """Run a comprehensive demo of the chunking platform"""
    
    print("🎭 Visual Chunking Platform - Live Demo")
    print("=" * 60)
    
    # Import components
    try:
        from chunking.text_chunker import TextChunker
        from utils.document_analyzer import DocumentAnalyzer
        from chunking.strategy_recommender import StrategyRecommender
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Please ensure all dependencies are installed: pip install -r requirements.txt")
        return
    
    # Demo text - academic paper style
    demo_text = """
    Abstract
    
    This paper presents a comprehensive analysis of machine learning approaches to natural language processing tasks. We investigate the effectiveness of transformer-based models in various applications including text classification, named entity recognition, and sentiment analysis.
    
    Introduction
    
    Natural language processing (NLP) has undergone significant transformation with the advent of deep learning techniques. Traditional approaches relied heavily on hand-crafted features and rule-based systems. However, modern transformer architectures have revolutionized the field by enabling models to learn contextual representations automatically.
    
    The emergence of large language models such as BERT, GPT, and T5 has demonstrated remarkable capabilities across diverse NLP tasks. These models leverage self-attention mechanisms to capture long-range dependencies and contextual relationships within text.
    
    Methodology
    
    Our experimental setup involves training and evaluating multiple transformer models on benchmark datasets. We employ a systematic approach to hyperparameter tuning and cross-validation to ensure robust performance metrics.
    
    Data Preprocessing
    
    Text preprocessing involves several critical steps: tokenization, normalization, and encoding. We utilize subword tokenization techniques to handle out-of-vocabulary words effectively. Additionally, we implement data augmentation strategies to improve model generalization.
    
    Model Architecture
    
    The transformer architecture consists of encoder and decoder layers with multi-head attention mechanisms. Each attention head focuses on different aspects of the input sequence, enabling the model to capture various linguistic patterns simultaneously.
    
    Results and Discussion
    
    Our experiments demonstrate significant improvements over baseline methods. The transformer-based approaches achieve state-of-the-art performance on multiple benchmarks, with particularly strong results in tasks requiring long-range context understanding.
    
    Performance metrics show consistent improvements across different domains and languages. The models exhibit robust performance even on out-of-domain data, indicating good generalization capabilities.
    
    Conclusion
    
    This study confirms the effectiveness of transformer-based models for NLP tasks. Future work will explore more efficient architectures and investigate transfer learning techniques for low-resource languages.
    """
    
    print("📄 Demo Document Loaded:")
    print(f"   Length: {len(demo_text)} characters")
    print(f"   Words: ~{len(demo_text.split())} words")
    print()
    
    # Initialize components
    chunker = TextChunker()
    analyzer = DocumentAnalyzer()
    recommender = StrategyRecommender()
    
    # 1. Document Analysis
    print("🔍 Step 1: Document Analysis")
    print("-" * 30)
    
    analysis = analyzer.analyze(demo_text)
    
    print(f"Document Type: {analysis.get('content_type', 'Unknown')}")
    print(f"Character Count: {analysis.get('char_count', 0):,}")
    print(f"Word Count: {analysis.get('word_count', 0):,}")
    print(f"Sentence Count: {analysis.get('sentence_count', 0):,}")
    print(f"Paragraph Count: {analysis.get('paragraph_count', 0):,}")
    print(f"Complexity Score: {analysis.get('complexity_score', 0):.3f}")
    print(f"Structure Score: {analysis.get('structure_score', 0):.3f}")
    print()
    
    # 2. Get Recommendation
    print("🤖 Step 2: AI-Powered Recommendation")
    print("-" * 40)
    
    recommendation = recommender.recommend(demo_text, use_case="academic")
    
    print(f"Recommended Strategy: {recommendation['primary_strategy']}")
    print(f"Confidence: {recommendation['confidence']:.1%}")
    print(f"Reasoning: {recommendation['reasoning']}")
    print("Parameters:")
    for key, value in recommendation['parameters'].items():
        print(f"  - {key}: {value}")
    print()
    
    # 3. Apply Multiple Strategies
    print("⚡ Step 3: Chunking Strategy Comparison")
    print("-" * 42)
    
    strategies_to_test = [
        ("semantic", {"similarity_threshold": 0.7, "min_chunk_size": 100}),
        ("paragraph", {"paragraphs_per_chunk": 2}),
        ("sentence", {"sentences_per_chunk": 4, "overlap_sentences": 1}),
        ("fixed", {"chunk_size": 800, "overlap": 100})
    ]
    
    results = {}
    
    for strategy_name, params in strategies_to_test:
        print(f"Testing {strategy_name} strategy...")
        
        chunks = chunker.chunk(demo_text, strategy_name, **params)
        stats = chunker.calculate_stats(chunks, demo_text)
        
        results[strategy_name] = {
            "chunks": chunks,
            "stats": stats,
            "params": params
        }
        
        print(f"  ✅ Generated {len(chunks)} chunks")
        print(f"     Average length: {stats['average_chunk_length']:.0f} chars")
        print(f"     Coverage: {stats['coverage_ratio']:.1%}")
        print()
    
    # 4. Show Results Summary
    print("📊 Step 4: Results Summary")
    print("-" * 26)
    
    print(f"{'Strategy':<12} {'Chunks':<8} {'Avg Length':<12} {'Coverage':<10} {'Quality'}")
    print("-" * 60)
    
    for strategy_name, result in results.items():
        stats = result["stats"]
        quality_score = (
            stats["coverage_ratio"] * 0.4 +
            (1 - stats["std_chunk_length"] / stats["average_chunk_length"]) * 0.3 +
            min(stats["average_chunk_length"] / 1000, 1.0) * 0.3
        ) * 100
        
        print(f"{strategy_name:<12} {stats['total_chunks']:<8} "
              f"{stats['average_chunk_length']:<12.0f} "
              f"{stats['coverage_ratio']:<10.1%} {quality_score:<7.1f}")
    
    print()
    
    # 5. Show Sample Chunks
    print("📝 Step 5: Sample Chunks (Semantic Strategy)")
    print("-" * 45)
    
    semantic_chunks = results["semantic"]["chunks"]
    
    for i, chunk in enumerate(semantic_chunks[:3]):
        print(f"Chunk {i+1} ({chunk['length']} chars):")
        print("-" * 20)
        # Show first 200 characters
        content = chunk["content"]
        preview = content[:200] + "..." if len(content) > 200 else content
        print(preview)
        print()
    
    # 6. Export Example
    print("💾 Step 6: Export Capabilities")
    print("-" * 30)
    
    export_data = {
        "document_info": {
            "length": len(demo_text),
            "analysis": analysis
        },
        "recommendation": recommendation,
        "chunks": [chunk["content"] for chunk in semantic_chunks],
        "metadata": {
            "strategy": "semantic",
            "chunk_count": len(semantic_chunks),
            "export_timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
        }
    }
    
    # Save to file
    with open("demo_output.json", "w") as f:
        json.dump(export_data, f, indent=2)
    
    print("✅ Results exported to 'demo_output.json'")
    print(f"   Contains {len(semantic_chunks)} chunks with metadata")
    print()
    
    # 7. Performance Tips
    print("🚀 Step 7: Performance Tips")
    print("-" * 27)
    
    print("Best strategy for different use cases:")
    print("  📚 Academic papers: semantic or paragraph chunking")
    print("  💬 Conversational text: sentence-based chunking")
    print("  📝 Technical docs: recursive or markdown-aware chunking")
    print("  🤖 RAG applications: token-based with 512-1024 tokens")
    print("  🔍 Search indexing: fixed-size with moderate overlap")
    print()
    
    print("🎉 Demo Complete!")
    print("=" * 60)
    print("Next steps:")
    print("1. Start the web interface: ./start.sh")
    print("2. Open http://localhost:3000 in your browser")
    print("3. Upload your own documents to test")
    print("4. Compare strategies and get AI recommendations")
    print("5. Export chunks for your NLP pipeline")

if __name__ == "__main__":
    run_demo()
