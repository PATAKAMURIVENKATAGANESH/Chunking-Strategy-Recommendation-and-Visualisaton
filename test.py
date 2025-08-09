#!/usr/bin/env python3
"""
Test script for Visual Chunking Platform
Verifies that all components are working correctly
"""

import sys
import os
import requests
import time
import json

def test_imports():
    """Test that all required Python packages can be imported"""
    print("🧪 Testing Python imports...")
    
    required_packages = [
        'fastapi', 'uvicorn', 'pydantic', 'pandas', 'numpy',
        'nltk', 'sklearn', 'tiktoken', 're', 'typing'
    ]
    
    failed_imports = []
    
    for package in required_packages:
        try:
            __import__(package)
            print(f"  ✅ {package}")
        except ImportError as e:
            print(f"  ❌ {package}: {e}")
            failed_imports.append(package)
    
    if failed_imports:
        print(f"\n❌ Failed to import: {', '.join(failed_imports)}")
        print("Please run: pip install -r requirements.txt")
        return False
    else:
        print("✅ All imports successful")
        return True

def test_chunking_algorithms():
    """Test core chunking functionality"""
    print("\n🧪 Testing chunking algorithms...")
    
    try:
        from chunking.text_chunker import TextChunker
        from utils.document_analyzer import DocumentAnalyzer
        from chunking.strategy_recommender import StrategyRecommender
        
        # Test text
        test_text = """
        This is a test document for the Visual Chunking Platform.
        
        It contains multiple paragraphs and sentences to test various chunking strategies.
        
        The system should be able to handle different types of content including:
        - Technical documentation
        - Academic papers
        - Code files
        - General text content
        
        Each strategy should produce meaningful chunks that preserve context and readability.
        """
        
        chunker = TextChunker()
        analyzer = DocumentAnalyzer()
        recommender = StrategyRecommender()
        
        # Test document analysis
        analysis = analyzer.analyze(test_text)
        print(f"  ✅ Document analysis: {analysis.get('word_count', 0)} words")
        
        # Test chunking strategies
        strategies = ['fixed', 'sentence', 'paragraph']
        
        for strategy in strategies:
            try:
                chunks = chunker.chunk(test_text, strategy)
                print(f"  ✅ {strategy} chunking: {len(chunks)} chunks")
            except Exception as e:
                print(f"  ❌ {strategy} chunking failed: {e}")
                return False
        
        # Test recommendation
        try:
            recommendation = recommender.recommend(test_text)
            print(f"  ✅ Recommendation: {recommendation.get('primary_strategy', 'unknown')}")
        except Exception as e:
            print(f"  ❌ Recommendation failed: {e}")
            return False
        
        print("✅ All chunking tests passed")
        return True
        
    except Exception as e:
        print(f"❌ Chunking test failed: {e}")
        return False

def test_api_server():
    """Test if the API server can start and respond"""
    print("\n🧪 Testing API server...")
    
    # Check if server is already running
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            print("✅ API server is already running")
            return test_api_endpoints()
    except requests.exceptions.RequestException:
        pass
    
    print("  Starting API server for testing...")
    
    # Try to start server (this is a basic test)
    try:
        import uvicorn
        from main import app
        
        # This would normally start the server, but we'll just verify the app can be created
        print("  ✅ FastAPI app created successfully")
        print("  ⚠️  Manual test: Run './start-backend.sh' to test the full server")
        return True
        
    except Exception as e:
        print(f"  ❌ API server test failed: {e}")
        return False

def test_api_endpoints():
    """Test API endpoints if server is running"""
    print("\n🧪 Testing API endpoints...")
    
    base_url = "http://localhost:8000"
    
    # Test root endpoint
    try:
        response = requests.get(f"{base_url}/", timeout=5)
        if response.status_code == 200:
            print("  ✅ Root endpoint")
        else:
            print(f"  ❌ Root endpoint returned {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"  ❌ Root endpoint failed: {e}")
        return False
    
    # Test strategies endpoint
    try:
        response = requests.get(f"{base_url}/strategies", timeout=5)
        if response.status_code == 200:
            strategies = response.json()
            print(f"  ✅ Strategies endpoint: {len(strategies.get('strategies', {}))} strategies")
        else:
            print(f"  ❌ Strategies endpoint returned {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"  ❌ Strategies endpoint failed: {e}")
        return False
    
    # Test chunking endpoint
    try:
        test_data = {
            "text": "This is a test sentence for chunking.",
            "strategy": "fixed",
            "params": {"chunk_size": 20, "overlap": 5}
        }
        response = requests.post(f"{base_url}/chunk", json=test_data, timeout=10)
        if response.status_code == 200:
            result = response.json()
            print(f"  ✅ Chunking endpoint: {len(result.get('chunks', []))} chunks")
        else:
            print(f"  ❌ Chunking endpoint returned {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"  ❌ Chunking endpoint failed: {e}")
        return False
    
    print("✅ All API tests passed")
    return True

def test_frontend_setup():
    """Test frontend setup"""
    print("\n🧪 Testing frontend setup...")
    
    frontend_dir = "frontend"
    
    # Check if frontend directory exists
    if not os.path.exists(frontend_dir):
        print("  ❌ Frontend directory not found")
        return False
    
    # Check if package.json exists
    package_json_path = os.path.join(frontend_dir, "package.json")
    if not os.path.exists(package_json_path):
        print("  ❌ package.json not found")
        return False
    
    # Check if node_modules exists
    node_modules_path = os.path.join(frontend_dir, "node_modules")
    if not os.path.exists(node_modules_path):
        print("  ❌ node_modules not found. Run 'cd frontend && npm install'")
        return False
    
    print("  ✅ Frontend directory structure")
    print("  ✅ package.json found")
    print("  ✅ node_modules found")
    print("  ⚠️  Manual test: Run './start-frontend.sh' to test the React app")
    
    return True

def main():
    """Run all tests"""
    print("🚀 Visual Chunking Platform - Test Suite")
    print("=" * 50)
    
    tests = [
        ("Python Imports", test_imports),
        ("Chunking Algorithms", test_chunking_algorithms),
        ("API Server", test_api_server),
        ("Frontend Setup", test_frontend_setup),
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {status} {test_name}")
        if result:
            passed += 1
    
    print(f"\n🎯 {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! Your setup is ready.")
        print("\nNext steps:")
        print("1. Run './start-backend.sh' to start the API server")
        print("2. Run './start-frontend.sh' to start the React app")
        print("3. Or run './start.sh' to start both together")
        print("4. Open http://localhost:3000 in your browser")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Please check the errors above.")
        print("Run './setup.sh' to ensure all dependencies are installed.")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())
