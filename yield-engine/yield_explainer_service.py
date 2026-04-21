"""
Yield Explainer Service
Takes yield prediction output and generates farmer-friendly explanations using Groq API
"""
import os
import sys
from pathlib import Path
from typing import Dict, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from groq import Groq
from dotenv import load_dotenv
import uvicorn

# Load environment variables from root .env
root_env = Path(__file__).parent.parent / ".env"
load_dotenv(root_env)

# Add yield-engine to path
sys.path.insert(0, str(Path(__file__).parent))

from services.yield_calculator import YieldCalculator

# Initialize FastAPI app
app = FastAPI(
    title="Yield Explainer Service",
    description="Farmer-friendly explanations for yield predictions using Groq AI",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
yield_calculator = YieldCalculator()
groq_api_key = os.getenv("GROQ_API_KEY", "")
groq_client = None

if groq_api_key:
    try:
        groq_client = Groq(api_key=groq_api_key)
        print("✅ Groq API initialized successfully")
    except Exception as e:
        print(f"⚠️ Groq API initialization failed: {e}")
else:
    print("⚠️ GROQ_API_KEY not found in environment")


# Request/Response Models
class YieldPredictionRequest(BaseModel):
    """Request model for yield prediction"""
    region: str = Field(..., description="Region name (e.g., 'punjab', 'maharashtra')")
    crop: str = Field(..., description="Crop name (e.g., 'wheat', 'rice', 'cotton')")
    mean_ndvi: Optional[float] = Field(None, description="Mean NDVI value (0-1)")
    soil_moisture: Optional[float] = Field(None, description="Soil moisture percentage")
    temperature: Optional[float] = Field(None, description="Temperature in Celsius")
    humidity: Optional[float] = Field(None, description="Humidity percentage")
    crop_height: Optional[float] = Field(None, description="Crop height in cm")
    N: Optional[float] = Field(None, description="Nitrogen (mg/kg)")
    P: Optional[float] = Field(None, description="Phosphorus (mg/kg)")
    K: Optional[float] = Field(None, description="Potassium (mg/kg)")
    language: str = Field("en", description="Language for explanation (en/hi/mr)")


class YieldPredictionResponse(BaseModel):
    """Response model with prediction and explanation"""
    success: bool
    prediction: Optional[Dict] = None
    explanation: Optional[str] = None
    language: str
    error: Optional[str] = None


def generate_farmer_explanation(prediction: Dict, language: str = "en") -> str:
    """
    Generate farmer-friendly explanation using Groq API
    
    Args:
        prediction: Yield prediction dictionary
        language: Language code (en/hi/mr)
    
    Returns:
        Farmer-friendly explanation text
    """
    if not groq_client:
        return generate_fallback_explanation(prediction, language)
    
    # Build prompt based on language
    if language == "hi":
        prompt = f"""तुम एक कृषि सलाहकार हो। नीचे दी गई फसल उपज की भविष्यवाणी को किसान के लिए सरल हिंदी में समझाओ:

फसल उपज भविष्यवाणी:
- अपेक्षित उपज: {prediction['expected_yield_tph']:.2f} टन प्रति हेक्टेयर
- आधार उपज: {prediction['baseline_yield']:.2f} टन प्रति हेक्टेयर
- स्वास्थ्य सूचकांक: {prediction['health_index']:.2f}
- तनाव कारक: {prediction['stress_factor']:.2f}
- मौसम कारक: {prediction['weather_factor']:.2f}
- विश्वास स्कोर: {prediction['confidence_score']:.2f}

कृपया निम्नलिखित बिंदुओं को शामिल करें:
1. 🌾 उपज की व्याख्या (यह अच्छी है या खराब?)
2. 📊 मुख्य कारक जो उपज को प्रभावित कर रहे हैं
3. ✅ सकारात्मक पहलू
4. ⚠️ चिंता के क्षेत्र (यदि कोई हो)
5. 💡 सुधार के लिए सुझाव

सरल, व्यावहारिक भाषा का उपयोग करें जो एक किसान समझ सके।"""
    
    elif language == "mr":
        prompt = f"""तुम्ही एक शेती सल्लागार आहात. खालील पीक उत्पादनाचा अंदाज शेतकऱ्यांसाठी सोप्या मराठीत समजावून सांगा:

पीक उत्पादन अंदाज:
- अपेक्षित उत्पादन: {prediction['expected_yield_tph']:.2f} टन प्रति हेक्टर
- मूळ उत्पादन: {prediction['baseline_yield']:.2f} टन प्रति हेक्टर
- आरोग्य निर्देशांक: {prediction['health_index']:.2f}
- ताण घटक: {prediction['stress_factor']:.2f}
- हवामान घटक: {prediction['weather_factor']:.2f}
- विश्वास गुण: {prediction['confidence_score']:.2f}

कृपया खालील मुद्दे समाविष्ट करा:
1. 🌾 उत्पादनाचे स्पष्टीकरण (हे चांगले आहे की वाईट?)
2. 📊 उत्पादनावर परिणाम करणारे मुख्य घटक
3. ✅ सकारात्मक बाजू
4. ⚠️ चिंतेचे क्षेत्र (जर असेल तर)
5. 💡 सुधारणेसाठी सूचना

सोपी, व्यावहारिक भाषा वापरा जी शेतकरी समजू शकेल।"""
    
    else:  # English
        prompt = f"""You are an agricultural advisor. Explain the following crop yield prediction to a farmer in simple, easy-to-understand language:

Crop Yield Prediction:
- Expected Yield: {prediction['expected_yield_tph']:.2f} tons per hectare
- Baseline Yield: {prediction['baseline_yield']:.2f} tons per hectare
- Health Index: {prediction['health_index']:.2f}
- Stress Factor: {prediction['stress_factor']:.2f}
- Weather Factor: {prediction['weather_factor']:.2f}
- Confidence Score: {prediction['confidence_score']:.2f}

Please include the following points:
1. 🌾 Yield Interpretation (Is this good or bad?)
2. 📊 Key factors affecting the yield
3. ✅ Positive aspects
4. ⚠️ Areas of concern (if any)
5. 💡 Recommendations for improvement

Use simple, practical language that a farmer can understand. Be encouraging but honest."""
    
    try:
        # Call Groq API
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful agricultural advisor who explains technical information in simple, farmer-friendly language."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        print(f"⚠️ Groq API error: {e}")
        return generate_fallback_explanation(prediction, language)


def generate_fallback_explanation(prediction: Dict, language: str = "en") -> str:
    """Generate fallback explanation when Groq API is not available"""
    
    expected = prediction['expected_yield_tph']
    baseline = prediction['baseline_yield']
    health = prediction['health_index']
    stress = prediction['stress_factor']
    confidence = prediction['confidence_score']
    
    # Determine yield quality
    if expected >= baseline * 0.9:
        quality = "excellent" if language == "en" else "उत्कृष्ट" if language == "hi" else "उत्तम"
    elif expected >= baseline * 0.7:
        quality = "good" if language == "en" else "अच्छी" if language == "hi" else "चांगली"
    else:
        quality = "below average" if language == "en" else "औसत से कम" if language == "hi" else "सरासरीपेक्षा कमी"
    
    if language == "hi":
        return f"""🌾 फसल उपज विश्लेषण

📊 अपेक्षित उपज: {expected:.2f} टन प्रति हेक्टेयर
यह उपज {quality} है।

✅ मुख्य बिंदु:
- फसल स्वास्थ्य: {health*100:.0f}%
- तनाव स्तर: {(1-stress)*100:.0f}%
- विश्वास स्तर: {confidence*100:.0f}%

💡 सुझाव:
{"- फसल अच्छी स्थिति में है। वर्तमान प्रबंधन जारी रखें।" if health > 0.7 else "- फसल स्वास्थ्य में सुधार की आवश्यकता है।"}
{"- मिट्टी की नमी और पोषक तत्वों की निगरानी करें।" if stress < 1.0 else "- वर्तमान स्थितियां अनुकूल हैं।"}
- नियमित रूप से फसल की जांच करते रहें।"""
    
    elif language == "mr":
        return f"""🌾 पीक उत्पादन विश्लेषण

📊 अपेक्षित उत्पादन: {expected:.2f} टन प्रति हेक्टर
हे उत्पादन {quality} आहे।

✅ मुख्य मुद्दे:
- पीक आरोग्य: {health*100:.0f}%
- ताण पातळी: {(1-stress)*100:.0f}%
- विश्वास पातळी: {confidence*100:.0f}%

💡 सूचना:
{"- पीक चांगल्या स्थितीत आहे। सध्याचे व्यवस्थापन चालू ठेवा।" if health > 0.7 else "- पीक आरोग्यात सुधारणा आवश्यक आहे।"}
{"- मातीची ओलावा आणि पोषक तत्वांचे निरीक्षण करा।" if stress < 1.0 else "- सध्याच्या परिस्थिती अनुकूल आहेत।"}
- नियमितपणे पिकाची तपासणी करत रहा।"""
    
    else:  # English
        return f"""🌾 Crop Yield Analysis

📊 Expected Yield: {expected:.2f} tons per hectare
This yield is {quality}.

✅ Key Points:
- Crop Health: {health*100:.0f}%
- Stress Level: {(1-stress)*100:.0f}%
- Confidence Level: {confidence*100:.0f}%

💡 Recommendations:
{"- Crop is in good condition. Continue current management practices." if health > 0.7 else "- Crop health needs improvement."}
{"- Monitor soil moisture and nutrient levels." if stress < 1.0 else "- Current conditions are favorable."}
- Keep monitoring the crop regularly."""


# API Endpoints
@app.get("/")
async def root():
    """API information"""
    return {
        "service": "Yield Explainer Service",
        "version": "1.0.0",
        "description": "Farmer-friendly explanations for yield predictions using Groq AI",
        "endpoints": {
            "/predict-and-explain": "POST - Get yield prediction with farmer-friendly explanation",
            "/health": "GET - Health check",
            "/docs": "GET - Interactive API documentation"
        },
        "groq_status": "available" if groq_client else "unavailable"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "yield_calculator": "available",
        "groq_api": "available" if groq_client else "unavailable (using fallback)"
    }


@app.post("/predict-and-explain", response_model=YieldPredictionResponse)
async def predict_and_explain(request: YieldPredictionRequest):
    """
    Get yield prediction with farmer-friendly explanation
    
    This endpoint:
    1. Calculates yield prediction using the yield calculator
    2. Generates farmer-friendly explanation using Groq AI
    3. Returns both in the specified language
    """
    try:
        # Prepare parameters for yield calculator
        params = {
            "region": request.region,
            "crop": request.crop,
        }
        
        # Add optional parameters
        if request.mean_ndvi is not None:
            params["mean_ndvi"] = request.mean_ndvi
        if request.soil_moisture is not None:
            params["soil_moisture"] = request.soil_moisture
        if request.temperature is not None:
            params["temperature"] = request.temperature
        if request.humidity is not None:
            params["humidity"] = request.humidity
        if request.crop_height is not None:
            params["crop_height"] = request.crop_height
        if request.N is not None:
            params["N"] = request.N
        if request.P is not None:
            params["P"] = request.P
        if request.K is not None:
            params["K"] = request.K
        
        # Get yield prediction
        print(f"\n🔄 Predicting yield for {request.crop} in {request.region}...")
        result = yield_calculator.predict(**params)
        
        # Convert to dictionary
        prediction = result.to_dict()
        
        # Generate farmer-friendly explanation
        print(f"🤖 Generating explanation in {request.language}...")
        explanation = generate_farmer_explanation(prediction, request.language)
        
        return YieldPredictionResponse(
            success=True,
            prediction=prediction,
            explanation=explanation,
            language=request.language
        )
    
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    print("\n" + "="*60)
    print("  🌾 Yield Explainer Service")
    print("  Farmer-Friendly Yield Predictions with Groq AI")
    print("="*60)
    print(f"\n  Starting server on http://0.0.0.0:8003")
    print(f"  API Docs: http://localhost:8003/docs")
    print(f"  Groq API: {'✅ Available' if groq_client else '⚠️ Unavailable (using fallback)'}")
    print("\n" + "="*60 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8003)
